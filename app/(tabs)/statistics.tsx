import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";

type FilterPeriod = "all" | "today" | "week" | "month";

export default function StatisticsScreen() {
  const { isAuthenticated } = useAuth();
  const [filterPeriod, setFilterPeriod] = useState<FilterPeriod>("month");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedShopId, setSelectedShopId] = useState<number | null>(null);

  // Fetch payments
  const { data: payments = [], isLoading: paymentsLoading } = trpc.payments.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  // Fetch shops
  const { data: shops = [] } = trpc.shops.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Fetch statistics
  const { data: stats } = trpc.statistics.getTotalAmount.useQuery(
    {
      startDate: getStartDate(filterPeriod),
      endDate: new Date().toISOString().split("T")[0],
    },
    { enabled: isAuthenticated }
  );

  const { data: paymentCount } = trpc.statistics.getPaymentCount.useQuery(
    {
      startDate: getStartDate(filterPeriod),
      endDate: new Date().toISOString().split("T")[0],
    },
    { enabled: isAuthenticated }
  );

  // Filter payments based on search and shop
  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const matchesSearch =
        searchQuery === "" ||
        payment.amount.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (payment.itemsDescription &&
          payment.itemsDescription.toLowerCase().includes(searchQuery.toLowerCase())) ||
        payment.transactionDate.includes(searchQuery);

      const matchesShop = selectedShopId === null || payment.shopId === selectedShopId;
      const matchesPeriod = filterPaymentByPeriod(payment, filterPeriod);

      return matchesSearch && matchesShop && matchesPeriod;
    });
  }, [payments, searchQuery, selectedShopId, filterPeriod]);

  // Calculate statistics
  const totalAmount = useMemo(() => {
    return filteredPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0).toFixed(2);
  }, [filteredPayments]);

  const averageAmount = useMemo(() => {
    return filteredPayments.length > 0
      ? (parseFloat(totalAmount) / filteredPayments.length).toFixed(2)
      : "0.00";
  }, [filteredPayments, totalAmount]);

  const maxAmount = useMemo(() => {
    if (filteredPayments.length === 0) return "0.00";
    return Math.max(...filteredPayments.map((p) => parseFloat(p.amount))).toFixed(2);
  }, [filteredPayments]);

  const minAmount = useMemo(() => {
    if (filteredPayments.length === 0) return "0.00";
    return Math.min(...filteredPayments.map((p) => parseFloat(p.amount))).toFixed(2);
  }, [filteredPayments]);

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center p-6">
        <Text className="text-2xl font-bold text-foreground mb-4">
          Veuillez vous connecter
        </Text>
      </ScreenContainer>
    );
  }

  if (paymentsLoading) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#1E88E5" />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="flex-1 p-4">
      <ScrollView className="flex-1">
        {/* Header */}
        <Text className="text-3xl font-bold text-foreground mb-6">Statistiques</Text>

        {/* Filter Buttons */}
        <View className="flex-row gap-2 mb-6">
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

        {/* Search Bar */}
        <View className="mb-6">
          <TextInput
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholder="Rechercher..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Shop Filter */}
        {shops.length > 0 && (
          <View className="mb-6">
            <Text className="text-sm font-semibold text-foreground mb-2">Filtrer par magasin</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="flex-row gap-2"
            >
              <Pressable
                onPress={() => setSelectedShopId(null)}
                className={`px-4 py-2 rounded-full ${
                  selectedShopId === null ? "bg-primary" : "bg-surface border border-border"
                }`}
              >
                <Text
                  className={`font-semibold ${
                    selectedShopId === null ? "text-white" : "text-foreground"
                  }`}
                >
                  Tous
                </Text>
              </Pressable>
              {shops.map((shop) => (
                <Pressable
                  key={shop.id}
                  onPress={() => setSelectedShopId(shop.id)}
                  className={`px-4 py-2 rounded-full ${
                    selectedShopId === shop.id ? "bg-primary" : "bg-surface border border-border"
                  }`}
                >
                  <Text
                    className={`font-semibold ${
                      selectedShopId === shop.id ? "text-white" : "text-foreground"
                    }`}
                  >
                    {shop.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Statistics Cards */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">Résumé</Text>

          {/* Total Amount */}
          <View className="bg-primary rounded-lg p-4 mb-3">
            <Text className="text-sm text-white opacity-80 mb-1">Montant total</Text>
            <Text className="text-3xl font-bold text-white">{totalAmount} MAD</Text>
            <Text className="text-xs text-white opacity-60 mt-2">
              {filteredPayments.length} transaction{filteredPayments.length !== 1 ? "s" : ""}
            </Text>
          </View>

          {/* Average Amount */}
          <View className="bg-surface border border-border rounded-lg p-4 mb-3">
            <Text className="text-sm text-muted mb-1">Montant moyen</Text>
            <Text className="text-2xl font-bold text-foreground">{averageAmount} MAD</Text>
          </View>

          {/* Max Amount */}
          <View className="bg-surface border border-border rounded-lg p-4 mb-3">
            <Text className="text-sm text-muted mb-1">Montant maximum</Text>
            <Text className="text-2xl font-bold text-foreground">{maxAmount} MAD</Text>
          </View>

          {/* Min Amount */}
          <View className="bg-surface border border-border rounded-lg p-4">
            <Text className="text-sm text-muted mb-1">Montant minimum</Text>
            <Text className="text-2xl font-bold text-foreground">{minAmount} MAD</Text>
          </View>
        </View>

        {/* Transactions List */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">
            Transactions ({filteredPayments.length})
          </Text>

          {filteredPayments.length === 0 ? (
            <View className="bg-surface rounded-lg p-6 items-center border border-border">
              <Text className="text-muted text-center">
                Aucune transaction trouvée pour les critères sélectionnés
              </Text>
            </View>
          ) : (
            filteredPayments.map((payment) => (
              <View
                key={payment.id}
                className="bg-surface border border-border rounded-lg p-4 mb-3"
              >
                <View className="flex-row justify-between items-start">
                  <View className="flex-1">
                    <Text className="text-lg font-bold text-primary">{payment.amount} MAD</Text>
                    <Text className="text-sm text-muted mt-1">{payment.transactionDate}</Text>
                    {payment.itemsDescription && (
                      <Text className="text-sm text-foreground mt-2 line-clamp-2">
                        {payment.itemsDescription}
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function getStartDate(period: FilterPeriod): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const date = String(today.getDate()).padStart(2, "0");

  switch (period) {
    case "today":
      return `${year}-${month}-${date}`;
    case "week":
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      return weekStart.toISOString().split("T")[0];
    case "month":
      return `${year}-${month}-01`;
    case "all":
    default:
      return "2000-01-01";
  }
}

function filterPaymentByPeriod(payment: any, period: FilterPeriod): boolean {
  const paymentDate = new Date(payment.transactionDate);
  const today = new Date();

  switch (period) {
    case "today": {
      const todayStr = today.toISOString().split("T")[0];
      return payment.transactionDate === todayStr;
    }
    case "week": {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      return paymentDate >= weekStart && paymentDate <= today;
    }
    case "month": {
      return (
        paymentDate.getFullYear() === today.getFullYear() &&
        paymentDate.getMonth() === today.getMonth()
      );
    }
    case "all":
    default:
      return true;
  }
}
