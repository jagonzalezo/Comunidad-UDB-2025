import { Link } from "expo-router";
import { Button, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Comunidad UDB Virtual 🎓</Text>
      <Text style={styles.subtitle}>Bienvenido a la App de Gestión de Eventos</Text>

      <Link href="/login" asChild>
        <Button title="Iniciar Sesión" />
      </Link>

      <View style={{ height: 12 }} />

      <Link href="/eventos" asChild>
        <Button title="Ver Eventos" />
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  subtitle: { fontSize: 16, marginBottom: 20 },
});
