import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";
import { invokeLLM } from "@/server/_core/llm";

interface ReceiptData {
  amount: string;
  date: string;
  time: string;
  itemsDescription?: string;
}

export default function AddTransactionScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [amount, setAmount] = useState("");
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [transactionTime, setTransactionTime] = useState(
    new Date().toTimeString().split(" ")[0]
  );
  const [itemsDescription, setItemsDescription] = useState("");
  const [shopId, setShopId] = useState<number | null>(null);

  // Fetch shops
  const { data: shops = [] } = trpc.shops.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Mutations
  const createPaymentMutation = trpc.payments.create.useMutation();

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center p-6">
        <Text className="text-2xl font-bold text-foreground mb-4">
          Veuillez vous connecter
        </Text>
        <Pressable
          onPress={() => router.push("/")}
          className="bg-primary px-8 py-3 rounded-full"
        >
          <Text className="text-white font-semibold">Se connecter</Text>
        </Pressable>
      </ScreenContainer>
    );
  }

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setSelectedImage(imageUri);

        // Automatically analyze the receipt
        await analyzeReceipt(imageUri);
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de sélectionner l'image");
      console.error("Image picker error:", error);
    }
  };

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission refusée", "Accès à la caméra requis");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setSelectedImage(imageUri);

        // Automatically analyze the receipt
        await analyzeReceipt(imageUri);
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de prendre une photo");
      console.error("Camera error:", error);
    }
  };

  const analyzeReceipt = async (imageUri: string) => {
    setIsAnalyzing(true);
    try {
      // Read image file and convert to base64
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: "base64" as any,
      });

      // Call Gemini API to analyze receipt
      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content:
              "You are a receipt analyzer. Extract the amount, date, and time from the receipt image. Return JSON with fields: amount (string, numeric value only), date (YYYY-MM-DD format), time (HH:MM:SS format), itemsDescription (string, optional). If the receipt is in French or Arabic, translate the itemsDescription to French.",
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this receipt and extract the payment information:",
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64}`,
                },
              },
            ] as any,
          },
        ],
        response_format: {
          type: "json_object" as any,
        },
      });

      // Parse the response
      const content = response.choices[0].message.content;
      const contentStr = typeof content === "string" ? content : JSON.stringify(content);

      try {
        const parsed = JSON.parse(contentStr);
        if (parsed.amount) setAmount(parsed.amount.toString());
        if (parsed.date) setTransactionDate(parsed.date);
        if (parsed.time) setTransactionTime(parsed.time);
        if (parsed.itemsDescription) setItemsDescription(parsed.itemsDescription);

        Alert.alert("Succès", "Reçu analysé avec succès!");
      } catch {
        console.warn("Failed to parse OCR response, using raw content");
        Alert.alert("Analyse complète", "Veuillez vérifier les données extraites");
      }
    } catch (error) {
      console.error("Receipt analysis error:", error);
      Alert.alert("Erreur", "Impossible d'analyser le reçu. Veuillez remplir manuellement.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    if (!amount || !transactionDate) {
      Alert.alert("Erreur", "Veuillez remplir le montant et la date");
      return;
    }

    setIsSubmitting(true);
    try {
      await createPaymentMutation.mutateAsync({
        amount,
        transactionDate,
        transactionTime: transactionTime || undefined,
        itemsDescription: itemsDescription || undefined,
        imageUri: selectedImage || undefined,
        shopId: shopId || undefined,
      });

      Alert.alert("Succès", "Transaction ajoutée avec succès!");
      router.back();
    } catch (error) {
      console.error("Submit error:", error);
      Alert.alert("Erreur", "Impossible d'ajouter la transaction");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer className="flex-1">
      <ScrollView className="flex-1 p-4">
        {/* Header */}
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-bold text-foreground">Ajouter une transaction</Text>
          <Pressable onPress={() => router.back()} className="p-2">
            <Text className="text-2xl text-foreground">×</Text>
          </Pressable>
        </View>

        {/* Image Section */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Reçu</Text>
          {selectedImage ? (
            <View className="relative">
              <Image
                source={{ uri: selectedImage }}
                className="w-full h-48 rounded-lg bg-surface"
              />
              <Pressable
                onPress={() => setSelectedImage(null)}
                className="absolute top-2 right-2 bg-error rounded-full w-8 h-8 items-center justify-center"
              >
                <Text className="text-white font-bold">×</Text>
              </Pressable>
            </View>
          ) : (
            <View className="bg-surface rounded-lg p-6 border border-dashed border-border">
              <Text className="text-center text-muted mb-4">Aucune image sélectionnée</Text>
              <View className="flex-row gap-3">
                <Pressable
                  onPress={takePhoto}
                  className="flex-1 bg-primary py-3 rounded-lg items-center"
                  disabled={isAnalyzing}
                >
                  <Text className="text-white font-semibold">
                    {isAnalyzing ? "Analyse..." : "Prendre une photo"}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={pickImage}
                  className="flex-1 bg-primary py-3 rounded-lg items-center"
                  disabled={isAnalyzing}
                >
                  <Text className="text-white font-semibold">
                    {isAnalyzing ? "Analyse..." : "Galerie"}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
          {isAnalyzing && (
            <View className="mt-3 items-center">
              <ActivityIndicator size="small" color="#1E88E5" />
              <Text className="text-sm text-muted mt-2">Analyse du reçu en cours...</Text>
            </View>
          )}
        </View>

        {/* Amount Field */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-foreground mb-2">Montant (MAD)</Text>
          <TextInput
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholder="0.00"
            placeholderTextColor="#999"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
        </View>

        {/* Date Field */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-foreground mb-2">Date (YYYY-MM-DD)</Text>
          <TextInput
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholder="2026-03-12"
            placeholderTextColor="#999"
            value={transactionDate}
            onChangeText={setTransactionDate}
          />
        </View>

        {/* Time Field */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-foreground mb-2">Heure (HH:MM:SS)</Text>
          <TextInput
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholder="14:30:00"
            placeholderTextColor="#999"
            value={transactionTime}
            onChangeText={setTransactionTime}
          />
        </View>

        {/* Items Description */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-foreground mb-2">Description</Text>
          <TextInput
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholder="Articles achetés..."
            placeholderTextColor="#999"
            value={itemsDescription}
            onChangeText={setItemsDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Shop Selection */}
        {shops.length > 0 && (
          <View className="mb-6">
            <Text className="text-sm font-semibold text-foreground mb-2">Magasin (optionnel)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
              <Pressable
                onPress={() => setShopId(null)}
                className={`px-4 py-2 rounded-full ${
                  shopId === null ? "bg-primary" : "bg-surface border border-border"
                }`}
              >
                <Text
                  className={`font-semibold ${
                    shopId === null ? "text-white" : "text-foreground"
                  }`}
                >
                  Aucun
                </Text>
              </Pressable>
              {shops.map((shop) => (
                <Pressable
                  key={shop.id}
                  onPress={() => setShopId(shop.id)}
                  className={`px-4 py-2 rounded-full ${
                    shopId === shop.id ? "bg-primary" : "bg-surface border border-border"
                  }`}
                >
                  <Text
                    className={`font-semibold ${
                      shopId === shop.id ? "text-white" : "text-foreground"
                    }`}
                  >
                    {shop.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Submit Button */}
        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting || !amount}
          className={`py-4 rounded-lg items-center mb-6 ${
            isSubmitting || !amount ? "bg-muted" : "bg-primary"
          }`}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text className="text-white font-bold text-lg">Ajouter la transaction</Text>
          )}
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
