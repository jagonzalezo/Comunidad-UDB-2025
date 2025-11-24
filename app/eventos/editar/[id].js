import { Link, router, useLocalSearchParams } from "expo-router";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { db } from "../../../config/firebase";

export default function EditarEventoScreen() {
  const { id } = useLocalSearchParams();
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [ubicacion, setUbicacion] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarEvento();
  }, [id]);

  const cargarEvento = async () => {
    try {
      const eventoRef = doc(db, "eventos", id);
      const eventoSnap = await getDoc(eventoRef);

      if (eventoSnap.exists()) {
        const datos = eventoSnap.data();
        setTitulo(datos.titulo || "");
        setDescripcion(datos.descripcion || "");
        setFecha(datos.fecha || "");
        setHora(datos.hora || "");
        setUbicacion(datos.ubicacion || "");
      } else {
        Alert.alert("Error", "Evento no encontrado", [
          {
            text: "OK",
            onPress: () => router.push("/eventos"),
          },
        ]);
      }
    } catch (error) {
      console.error("Error al cargar evento:", error);
      Alert.alert("Error", "No se pudo cargar el evento");
    } finally {
      setCargando(false);
    }
  };

  const handleActualizarEvento = async () => {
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

    setGuardando(true);

    try {
      // Combinar fecha y hora para crear un timestamp
      const fechaHora = new Date(`${fecha}T${hora}:00`);

      // Actualizar evento en Firestore
      const eventoRef = doc(db, "eventos", id);
      await updateDoc(eventoRef, {
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        fecha: fecha.trim(),
        hora: hora.trim(),
        fechaHora: fechaHora,
        ubicacion: ubicacion.trim(),
        updatedAt: serverTimestamp(),
      });

      Alert.alert("Éxito", "Evento actualizado correctamente", [
        {
          text: "OK",
          onPress: () => {
            // Volver a la pantalla de detalle del evento
            router.push(`/eventos/${id}`);
          },
        },
      ]);
    } catch (error) {
      console.error("Error al actualizar evento:", error);
      Alert.alert("Error", "No se pudo actualizar el evento. Intenta nuevamente.");
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#1E3A8A" />
        <Text style={styles.cargandoTexto}>Cargando evento...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Editar Evento</Text>
      <Text style={styles.subtitle}>Modifica la información del evento</Text>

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
          <Button
            title={guardando ? "Guardando..." : "Guardar Cambios"}
            onPress={handleActualizarEvento}
            disabled={guardando}
            color="#1E3A8A"
          />
        </View>

        <View style={styles.buttonContainer}>
          <Link href={`/eventos/${id}`} asChild>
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
  cargandoTexto: {
    marginTop: 12,
    fontSize: 16,
    color: "#6B7280",
  },
});

