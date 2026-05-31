import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";


interface RepoProps {
  id: string;
  repoNome: string;
  repoDescricao: string;
  repoEstrelas: number;
  donoNome: string;
  donoAvatar: string;
  donoTipo: string;
}

export default function Index() {
  const [repositorios, setRepositorios] = useState<RepoProps[]>([]);

  // Atualiza a lista de repositórios sempre que a tela principal aparecer
  useFocusEffect(
    useCallback(() => {
      carregarDados();
    }, []),
  );

  const carregarDados = async () => {
    const dados = await AsyncStorage.getItem("@GitHubApp:repos");
    if (dados) setRepositorios(JSON.parse(dados));
  };

  const limparDados = async () => {
    // Remove do AsyncStorage e atualiza a tela na mesma hora
    await AsyncStorage.removeItem("@GitHubApp:repos");
    setRepositorios([]);
    Alert.alert("Limpeza", "Todos os repositórios foram apagados.");
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "Repositórios GitHub",
          headerRight: () => (
            <View style={styles.headerButtons}>
              <TouchableOpacity onPress={limparDados} style={styles.btnAcao}>
                <Text style={styles.btnTexto}>-</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push("/adicionar")}
                style={styles.btnAcao}
              >
                <Text style={styles.btnTexto}>+</Text>
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      {repositorios.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Nenhum repositório salvo ainda.</Text>
        </View>
      ) : (
        <FlatList
          data={repositorios}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 15 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.repoNome}</Text>
              <Text style={styles.cardDesc} numberOfLines={2}>
                {item.repoDescricao}
              </Text>
              <Text style={styles.cardInfo}>
                ⭐ Estrelas: {item.repoEstrelas}
              </Text>

              <View style={styles.donoContainer}>
                <Image
                  source={{ uri: item.donoAvatar }}
                  style={styles.avatar}
                />
                <View>
                  <Text style={styles.donoNome}>Dono: {item.donoNome}</Text>
                  <Text style={styles.donoTipo}>Tipo: {item.donoTipo}</Text>
                </View>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  headerButtons: { flexDirection: "row", gap: 15, paddingRight: 10 },
  btnAcao: {
    width: 35,
    height: 35,
    backgroundColor: "#007bff",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  btnTexto: { color: "#fff", fontSize: 24, fontWeight: "bold", lineHeight: 26 },
  emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 16, color: "#666" },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#007bff",
    marginBottom: 5,
  },
  cardDesc: { fontSize: 14, color: "#555", marginBottom: 10 },
  cardInfo: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  donoContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#eee",
    paddingTop: 10,
  },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  donoNome: { fontSize: 14, fontWeight: "bold", color: "#333" },
  donoTipo: { fontSize: 12, color: "#777" },
});
