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
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";

export default function PaymentDetailScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch payment details
  const { data: payment, isLoading, refetch } = trpc.payments.getById.useQuery(
    { id: parseInt(id || "0") },
    { enabled: isAuthenticated && !!id }
  );

  // Fetch shops for selection
  const { data: shops = [] } = trpc.shops.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Form state for editing
  const [amount, setAmount] = useState(payment?.amount || "");
  const [transactionDate, setTransactionDate] = useState(payment?.transactionDate || "");
  const [transactionTime, setTransactionTime] = useState(payment?.transactionTime || "");
  const [itemsDescription, setItemsDescription] = useState(payment?.itemsDescription || "");
  const [shopId, setShopId] = useState<number | null>(payment?.shopId || null);

  // Mutations
  const updatePaymentMutation = trpc.payments.update.useMutation();
  const deletePaymentMutation = trpc.payments.delete.useMutation();

  // Update form when payment data loads
  React.useEffect(() => {
    if (payment) {
      setAmount(payment.amount);
      setTransactionDate(payment.transactionDate);
      setTransactionTime(payment.transactionTime || "");
      setItemsDescription(payment.itemsDescription || "");
      setShopId(payment.shopId || null);
    }
  }, [payment]);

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

  if (isLoading) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#1E88E5" />
      </ScreenContainer>
    );
  }

  if (!payment) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center p-6">
        <Text className="text-lg text-foreground mb-4">Transaction non trouvée</Text>
        <Pressable
          onPress={() => router.back()}
          className="bg-primary px-8 py-3 rounded-full"
        >
          <Text className="text-white font-semibold">Retour</Text>
        </Pressable>
      </ScreenContainer>
    );
  }

  const handleUpdate = async () => {
    if (!amount || !transactionDate) {
      Alert.alert("Erreur", "Veuillez remplir le montant et la date");
      return;
    }

    setIsSubmitting(true);
    try {
      await updatePaymentMutation.mutateAsync({
        id: payment.id,
        amount,
        transactionDate,
        transactionTime: transactionTime || undefined,
        itemsDescription: itemsDescription || undefined,
        shopId: shopId || undefined,
      });

      Alert.alert("Succès", "Transaction mise à jour avec succès!");
      setIsEditing(false);
      refetch();
    } catch (error) {
      console.error("Update error:", error);
      Alert.alert("Erreur", "Impossible de mettre à jour la transaction");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Confirmation",
      "Êtes-vous sûr de vouloir supprimer cette transaction?",
      [
        {
          text: "Annuler",
          onPress: () => {},
          style: "cancel",
        },
        {
          text: "Supprimer",
          onPress: async () => {
            try {
              await deletePaymentMutation.mutateAsync({ id: payment.id });
              Alert.alert("Succès", "Transaction supprimée avec succès!");
              router.back();
            } catch (error) {
              console.error("Delete error:", error);
              Alert.alert("Erreur", "Impossible de supprimer la transaction");
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  const shopName = shops.find((s) => s.id === shopId)?.name || "Non spécifié";

  return (
    <ScreenContainer className="flex-1">
      <ScrollView className="flex-1 p-4">
        {/* Header */}
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-bold text-foreground">Détails de la transaction</Text>
          <Pressable onPress={() => router.back()} className="p-2">
            <Text className="text-2xl text-foreground">×</Text>
          </Pressable>
        </View>

        {/* Image Section */}
        {payment.imageUri && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-foreground mb-3">Reçu</Text>
            <Image
              source={{ uri: payment.imageUri }}
              className="w-full h-64 rounded-lg bg-surface"
            />
          </View>
        )}

        {/* Display Mode */}
        {!isEditing ? (
          <>
            {/* Amount Display */}
            <View className="mb-4 bg-surface rounded-lg p-4 border border-border">
              <Text className="text-sm text-muted mb-1">Montant</Text>
              <Text className="text-3xl font-bold text-primary">{payment.amount} MAD</Text>
            </View>

            {/* Date Display */}
            <View className="mb-4 bg-surface rounded-lg p-4 border border-border">
              <Text className="text-sm text-muted mb-1">Date</Text>
              <Text className="text-lg font-semibold text-foreground">{payment.transactionDate}</Text>
            </View>

            {/* Time Display */}
            {payment.transactionTime && (
              <View className="mb-4 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-sm text-muted mb-1">Heure</Text>
                <Text className="text-lg font-semibold text-foreground">{payment.transactionTime}</Text>
              </View>
            )}

            {/* Shop Display */}
            <View className="mb-4 bg-surface rounded-lg p-4 border border-border">
              <Text className="text-sm text-muted mb-1">Magasin</Text>
              <Text className="text-lg font-semibold text-foreground">{shopName}</Text>
            </View>

            {/* Description Display */}
            {payment.itemsDescription && (
              <View className="mb-6 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-sm text-muted mb-2">Description</Text>
                <Text className="text-base text-foreground">{payment.itemsDescription}</Text>
              </View>
            )}

            {/* Metadata */}
            <View className="mb-6 bg-surface rounded-lg p-4 border border-border">
              <Text className="text-xs text-muted mb-2">Créée le: {new Date(payment.createdAt).toLocaleDateString("fr-FR")}</Text>
              <Text className="text-xs text-muted">Modifiée le: {new Date(payment.updatedAt).toLocaleDateString("fr-FR")}</Text>
            </View>

            {/* Action Buttons */}
            <View className="flex-row gap-3 mb-6">
              <Pressable
                onPress={() => setIsEditing(true)}
                className="flex-1 bg-primary py-3 rounded-lg items-center"
              >
                <Text className="text-white font-bold">Modifier</Text>
              </Pressable>
              <Pressable
                onPress={handleDelete}
                className="flex-1 bg-error py-3 rounded-lg items-center"
              >
                <Text className="text-white font-bold">Supprimer</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            {/* Edit Mode */}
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

            {/* Edit Action Buttons */}
            <View className="flex-row gap-3 mb-6">
              <Pressable
                onPress={handleUpdate}
                disabled={isSubmitting}
                className={`flex-1 py-3 rounded-lg items-center ${
                  isSubmitting ? "bg-muted" : "bg-primary"
                }`}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-white font-bold">Enregistrer</Text>
                )}
              </Pressable>
              <Pressable
                onPress={() => setIsEditing(false)}
                className="flex-1 bg-surface border border-border py-3 rounded-lg items-center"
              >
                <Text className="text-foreground font-bold">Annuler</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
