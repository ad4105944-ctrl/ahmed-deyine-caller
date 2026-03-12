import { FlatList, Pressable, Text, View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";

export default function HomeScreen() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [filterPeriod, setFilterPeriod] = useState<"all" | "today" | "week" | "month">("all");

  // Fetch payments
  const { data: payments = [], isLoading: paymentsLoading, refetch } = trpc.payments.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (authLoading || paymentsLoading) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#1E88E5" />
      </ScreenContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center p-6">
        <Text className="text-2xl font-bold text-foreground mb-4">Saad Al-Jah</Text>
        <Text className="text-base text-muted text-center mb-8">
          Veuillez vous connecter pour continuer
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

  const sortedPayments = [...payments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleAddTransaction = () => {
    // TODO: Créer l'écran d'ajout de transaction
    console.log("Add transaction");
  };

  const handlePaymentPress = (paymentId: number) => {
    // TODO: Créer l'écran de détail
    console.log("Payment detail:", paymentId);
  };

  const handleDeletePayment = async (paymentId: number) => {
    try {
      const deleteMutation = trpc.payments.delete.useMutation();
      await deleteMutation.mutateAsync({ id: paymentId });
      refetch();
    } catch (error) {
      console.error("Failed to delete payment:", error);
    }
  };

  return (
    <ScreenContainer className="flex-1 p-4">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-6">
        <Text className="text-3xl font-bold text-foreground">Saad Al-Jah</Text>
        <Pressable
          onPress={handleAddTransaction}
          className="w-12 h-12 bg-primary rounded-full items-center justify-center"
        >
          <Text className="text-white text-2xl font-bold">+</Text>
        </Pressable>
      </View>

      {/* Filter Buttons */}
      <View className="flex-row gap-2 mb-4">
        {(["all", "today", "week", "month"] as const).map((period) => (
          <Pressable
            key={period}
            onPress={() => setFilterPeriod(period)}
            className={`px-4 py-2 rounded-full ${
              filterPeriod === period ? "bg-primary" : "bg-surface border border-border"
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                filterPeriod === period ? "text-white" : "text-foreground"
              }`}
            >
              {period === "all"
                ? "Tous"
                : period === "today"
                  ? "Aujourd'hui"
                  : period === "week"
                    ? "Semaine"
                    : "Mois"}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Payments List */}
      {sortedPayments.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted text-base">Aucune transaction pour le moment</Text>
          <Text className="text-muted text-sm mt-2">Appuyez sur + pour ajouter une transaction</Text>
        </View>
      ) : (
        <FlatList
          data={sortedPayments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handlePaymentPress(item.id)}
              className="bg-surface rounded-lg p-4 mb-3 border border-border"
            >
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <Text className="text-lg font-bold text-primary">{item.amount} MAD</Text>
                  <Text className="text-sm text-muted mt-1">{item.transactionDate}</Text>
                  {item.itemsDescription && (
                    <Text className="text-sm text-foreground mt-2 line-clamp-2">
                      {item.itemsDescription}
                    </Text>
                  )}
                </View>
                <Pressable
                  onPress={() => handleDeletePayment(item.id)}
                  className="ml-2 p-2"
                >
                  <Text className="text-error text-lg">×</Text>
                </Pressable>
              </View>
            </Pressable>
          )}
          scrollEnabled={true}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </ScreenContainer>
  );
}
