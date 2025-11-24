import { Link, router } from "expo-router";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useState } from "react";
import { ActivityIndicator, Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { db } from "../../config/firebase";

export default function CrearEventoScreen() {
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [ubicacion, setUbicacion] = useState("");
  const [cargando, setCargando] = useState(false);

  const handleCrearEvento = async () => {
    // Validación básica
    if (!titulo.trim() || !descripcion.trim() || !fecha.trim() || !hora.trim() || !ubicacion.trim()) {
      Alert.alert("Error", "Por favor completa todos los campos");
      return;
    }

    // Validar formato de fecha (YYYY-MM-DD)
    const fechaRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!fechaRegex.test(fecha)) {
      Alert.alert("Error", "La fecha debe estar en formato YYYY-MM-DD (ejemplo: 2025-03-15)");
      return;
    }

    // Validar formato de hora (HH:MM)
    const horaRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    if (!horaRegex.test(hora)) {
      Alert.alert("Error", "La hora debe estar en formato HH:MM (ejemplo: 14:30)");
      return;
    }

    setCargando(true);

    try {
      console.log("🔄 Iniciando creación de evento...");
      
      // Combinar fecha y hora para crear un timestamp
      const fechaHora = new Date(`${fecha}T${hora}:00`);
      console.log("📅 Fecha/Hora combinada:", fechaHora);

      const datosEvento = {
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        fecha: fecha.trim(),
        hora: hora.trim(),
        fechaHora: fechaHora,
        ubicacion: ubicacion.trim(),
        createdAt: serverTimestamp(),
        participantes: [],
        comentarios: [],
        calificacionPromedio: 0,
      };

      console.log("📝 Datos del evento:", datosEvento);
      console.log("🔥 Intentando guardar en Firestore...");

      // Guardar evento en Firestore con timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Timeout: La operación tardó demasiado")), 10000)
      );

      const savePromise = addDoc(collection(db, "eventos"), datosEvento);

      const docRef = await Promise.race([savePromise, timeoutPromise]);

      console.log("✅ Evento creado exitosamente con ID:", docRef.id);

      Alert.alert("Éxito", "Evento creado correctamente", [
        {
          text: "OK",
          onPress: () => {
            // Limpiar formulario
            setTitulo("");
            setDescripcion("");
            setFecha("");
            setHora("");
            setUbicacion("");
            // Volver a la pantalla de eventos
            router.push("/eventos");
          },
        },
      ]);
    } catch (error) {
      console.error("❌ Error al crear evento:", error);
      console.error("Error completo:", JSON.stringify(error, null, 2));
      
      let mensajeError = "No se pudo crear el evento. Intenta nuevamente.";
      
      if (error.code === "permission-denied") {
        mensajeError = "Error de permisos: Verifica las reglas de seguridad de Firestore. Necesitas permitir escritura en la colección 'eventos'.";
      } else if (error.code === "unavailable") {
        mensajeError = "Error de conexión: Verifica tu conexión a internet.";
      } else if (error.message?.includes("Timeout")) {
        mensajeError = "La operación tardó demasiado. Verifica tu conexión o las reglas de Firestore.";
      } else if (error.message) {
        mensajeError = `Error: ${error.message}`;
      }
      
      Alert.alert("Error", mensajeError, [
        { text: "Ver consola", onPress: () => console.log("Error detallado:", error) },
        { text: "OK" }
      ]);
    } finally {
      setCargando(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Crear Nuevo Evento</Text>
      <Text style={styles.subtitle}>Completa la información del evento</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Título del Evento *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: Taller de Programación"
          value={titulo}
          onChangeText={setTitulo}
          maxLength={100}
        />

        <Text style={styles.label}>Descripción *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Describe el evento..."
          value={descripcion}
          onChangeText={setDescripcion}
          multiline
          numberOfLines={4}
          maxLength={500}
        />

        <Text style={styles.label}>Fecha *</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD (ejemplo: 2025-03-15)"
          value={fecha}
          onChangeText={setFecha}
        />
        <Text style={styles.helperText}>Formato: YYYY-MM-DD</Text>

        <Text style={styles.label}>Hora *</Text>
        <TextInput
          style={styles.input}
          placeholder="HH:MM (ejemplo: 14:30)"
          value={hora}
          onChangeText={setHora}
        />
        <Text style={styles.helperText}>Formato: HH:MM (24 horas)</Text>

        <Text style={styles.label}>Ubicación *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: Auditorio Principal, UDB"
          value={ubicacion}
          onChangeText={setUbicacion}
          maxLength={200}
        />

        <View style={styles.buttonContainer}>
          {cargando ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#1E3A8A" />
              <Text style={styles.loadingText}>Creando evento...</Text>
            </View>
          ) : (
            <Button
              title="Crear Evento"
              onPress={handleCrearEvento}
              disabled={cargando}
              color="#1E3A8A"
            />
          )}
        </View>

        <View style={styles.buttonContainer}>
          <Link href="/eventos" asChild>
            <Button title="Cancelar" color="#6B7280" />
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  contentContainer: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
    color: "#1E3A8A",
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: "center",
    color: "#6B7280",
  },
  form: {
    width: "100%",
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#374151",
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 4,
    backgroundColor: "#F9FAFB",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  helperText: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 16,
    fontStyle: "italic",
  },
  buttonContainer: {
    marginTop: 12,
    marginBottom: 8,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
  },
  loadingText: {
    marginLeft: 12,
    fontSize: 16,
    color: "#1E3A8A",
  },
});

