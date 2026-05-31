import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Stack, router } from "expo-router";
import { useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function Adicionar() {
  const [ownerId, setOwnerId] = useState("");
  const [repoId, setRepoId] = useState("");

  const handleAdicionar = async () => {
    // Evita buscas vazias na API
    if (!ownerId || !repoId)
      return Alert.alert("Erro", "Preencha os dois campos.");

    try {
      // Faz a requisição na API do GitHub usando o Axios
      const response = await axios.get(
        `https://api.github.com/repos/${ownerId}/${repoId}`,
      );

      // Monta o objeto com os 6 dados exigidos na atividade
      const novoRepo = {
        id: response.data.id.toString(),
        repoNome: response.data.name,
        repoDescricao: response.data.description || "Sem descrição",
        repoEstrelas: response.data.stargazers_count,
        donoNome: response.data.owner.login,
        donoAvatar: response.data.owner.avatar_url,
        donoTipo: response.data.owner.type,
      };

      // Resgata os dados antigos para não sobrescrevê-los
      const dadosSalvos = await AsyncStorage.getItem("@GitHubApp:repos");
      const listaRepos = dadosSalvos ? JSON.parse(dadosSalvos) : [];

      // Adiciona o novo repositório e salva no banco local
      listaRepos.push(novoRepo);
      await AsyncStorage.setItem(
        "@GitHubApp:repos",
        JSON.stringify(listaRepos),
      );

      Alert.alert("Sucesso", "Repositório adicionado!");
      router.back();
    } catch {
      // Cai aqui se o repositório não existir (Erro 404)
      Alert.alert('Erro', 'Repositório não encontrado no GitHub.');
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Adicionar Repositório" }} />

      <View style={styles.form}>
        <Text style={styles.label}>Dono do Repositório (ownerid):</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: nomeUsuario"
          value={ownerId}
          onChangeText={setOwnerId}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Nome do Repositório (repoid):</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: nomeRepositorio"
          value={repoId}
          onChangeText={setRepoId}
          autoCapitalize="none"
        />

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.btnCancelar]}
            onPress={() => router.back()}
          >
            <Text style={styles.btnTexto}>Cancelar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.btnAdicionar]}
            onPress={handleAdicionar}
          >
            <Text style={styles.btnTexto}>Adicionar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f5f5f5" },
  form: { marginTop: 20 },
  label: { fontSize: 16, fontWeight: "500", marginBottom: 5, color: "#333" },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  btnCancelar: { backgroundColor: "#dc3545" },
  btnAdicionar: { backgroundColor: "#28a745" },
  btnTexto: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
