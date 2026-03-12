import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Switch,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";
import { useThemeContext } from "@/lib/theme-provider";

export default function SettingsScreen() {
  const router = useRouter();
  const { isAuthenticated, logout } = useAuth();
  const { colorScheme, setColorScheme } = useThemeContext();
  const [showAddShop, setShowAddShop] = useState(false);
  const [newShopName, setNewShopName] = useState("");
  const [newShopDescription, setNewShopDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch shops
  const { data: shops = [], refetch: refetchShops } = trpc.shops.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Mutations
  const createShopMutation = trpc.shops.create.useMutation();
  const deleteShopMutation = trpc.shops.delete.useMutation();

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

  const handleAddShop = async () => {
    if (!newShopName.trim()) {
      Alert.alert("Erreur", "Veuillez entrer le nom du magasin");
      return;
    }

    setIsSubmitting(true);
    try {
      await createShopMutation.mutateAsync({
        name: newShopName,
        description: newShopDescription || undefined,
      });

      Alert.alert("Succès", "Magasin ajouté avec succès!");
      setNewShopName("");
      setNewShopDescription("");
      setShowAddShop(false);
      refetchShops();
    } catch (error) {
      console.error("Add shop error:", error);
      Alert.alert("Erreur", "Impossible d'ajouter le magasin");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteShop = (shopId: number, shopName: string) => {
    Alert.alert(
      "Confirmation",
      `Êtes-vous sûr de vouloir supprimer "${shopName}"?`,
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
              await deleteShopMutation.mutateAsync({ id: shopId });
              Alert.alert("Succès", "Magasin supprimé avec succès!");
              refetchShops();
            } catch (error) {
              console.error("Delete shop error:", error);
              Alert.alert("Erreur", "Impossible de supprimer le magasin");
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      "Confirmation",
      "Êtes-vous sûr de vouloir vous déconnecter?",
      [
        {
          text: "Annuler",
          onPress: () => {},
          style: "cancel",
        },
        {
          text: "Déconnecter",
          onPress: async () => {
            try {
              await logout();
              router.replace("/");
            } catch (error) {
              console.error("Logout error:", error);
              Alert.alert("Erreur", "Impossible de se déconnecter");
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  return (
    <ScreenContainer className="flex-1 p-4">
      <ScrollView className="flex-1">
        {/* Header */}
        <Text className="text-3xl font-bold text-foreground mb-6">Paramètres</Text>

        {/* Theme Section */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">Apparence</Text>
          <View className="bg-surface border border-border rounded-lg p-4 flex-row justify-between items-center">
            <View>
              <Text className="text-base font-semibold text-foreground">Mode sombre</Text>
              <Text className="text-sm text-muted mt-1">
                {colorScheme === "dark" ? "Activé" : "Désactivé"}
              </Text>
            </View>
            <Switch
              value={colorScheme === "dark"}
              onValueChange={() => setColorScheme(colorScheme === "dark" ? "light" : "dark")}
              trackColor={{ false: "#ccc", true: "#1E88E5" }}
              thumbColor={colorScheme === "dark" ? "#fff" : "#f4f3f4"}
            />
          </View>
        </View>

        {/* Shops Management Section */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-lg font-bold text-foreground">Magasins</Text>
            <Pressable
              onPress={() => setShowAddShop(!showAddShop)}
              className="bg-primary px-4 py-2 rounded-full"
            >
              <Text className="text-white font-semibold">
                {showAddShop ? "Annuler" : "Ajouter"}
              </Text>
            </Pressable>
          </View>

          {/* Add Shop Form */}
          {showAddShop && (
            <View className="bg-surface border border-border rounded-lg p-4 mb-4">
              <TextInput
                className="bg-white border border-border rounded-lg px-4 py-3 text-foreground mb-3"
                placeholder="Nom du magasin"
                placeholderTextColor="#999"
                value={newShopName}
                onChangeText={setNewShopName}
              />
              <TextInput
                className="bg-white border border-border rounded-lg px-4 py-3 text-foreground mb-3"
                placeholder="Description (optionnel)"
                placeholderTextColor="#999"
                value={newShopDescription}
                onChangeText={setNewShopDescription}
                multiline
                numberOfLines={2}
              />
              <Pressable
                onPress={handleAddShop}
                disabled={isSubmitting}
                className={`py-3 rounded-lg items-center ${
                  isSubmitting ? "bg-muted" : "bg-primary"
                }`}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-white font-bold">Ajouter le magasin</Text>
                )}
              </Pressable>
            </View>
          )}

          {/* Shops List */}
          {shops.length === 0 ? (
            <View className="bg-surface border border-border rounded-lg p-4 items-center">
              <Text className="text-muted text-center">Aucun magasin ajouté</Text>
            </View>
          ) : (
            shops.map((shop) => (
              <View
                key={shop.id}
                className="bg-surface border border-border rounded-lg p-4 mb-3 flex-row justify-between items-start"
              >
                <View className="flex-1">
                  <Text className="text-base font-bold text-foreground">{shop.name}</Text>
                  {shop.description && (
                    <Text className="text-sm text-muted mt-1">{shop.description}</Text>
                  )}
                  <Text className="text-xs text-muted mt-2">
                    Créé le: {new Date(shop.createdAt).toLocaleDateString("fr-FR")}
                  </Text>
                </View>
                <Pressable
                  onPress={() => handleDeleteShop(shop.id, shop.name)}
                  className="ml-2 p-2"
                >
                  <Text className="text-error text-lg font-bold">×</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>

        {/* About Section */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">À propos</Text>
          <View className="bg-surface border border-border rounded-lg p-4">
            <View className="mb-3">
              <Text className="text-sm text-muted">Application</Text>
              <Text className="text-base font-semibold text-foreground mt-1">Saad Al-Jah</Text>
            </View>
            <View className="mb-3">
              <Text className="text-sm text-muted">Version</Text>
              <Text className="text-base font-semibold text-foreground mt-1">1.0.0</Text>
            </View>
            <View>
              <Text className="text-sm text-muted">Devise</Text>
              <Text className="text-base font-semibold text-foreground mt-1">MAD (Dirham)</Text>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <Pressable
          onPress={handleLogout}
          className="bg-error py-4 rounded-lg items-center mb-6"
        >
          <Text className="text-white font-bold text-lg">Se déconnecter</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
