import { Link, router, useLocalSearchParams } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text, View } from "react-native";
import { db } from "../../config/firebase";

export default function DetalleEventoScreen() {
  const { id } = useLocalSearchParams();
  const [evento, setEvento] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarEvento();
  }, [id]);

  const cargarEvento = async () => {
    try {
      const eventoRef = doc(db, "eventos", id);
      const eventoSnap = await getDoc(eventoRef);

      if (eventoSnap.exists()) {
        setEvento({
          id: eventoSnap.id,
          ...eventoSnap.data(),
        });
      } else {
        console.log("Evento no encontrado");
      }
    } catch (error) {
      console.error("Error al cargar evento:", error);
    } finally {
      setCargando(false);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "Fecha no disponible";
    const fechaObj = fecha.toDate ? fecha.toDate() : new Date(fecha);
    return fechaObj.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (cargando) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#1E3A8A" />
        <Text style={styles.cargandoTexto}>Cargando evento...</Text>
      </View>
    );
  }

  if (!evento) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Evento no encontrado</Text>
        <View style={styles.buttonContainer}>
          <Link href="/eventos" asChild>
            <Button title="Volver a eventos" color="#1E3A8A" />
          </Link>
        </View>
      </View>
    );
  }

  const fechaFormateada = evento.fechaHora ? formatearFecha(evento.fechaHora) : evento.fecha;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.titulo}>{evento.titulo}</Text>
      </View>

      <View style={styles.infoSection}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>📅 Fecha:</Text>
          <Text style={styles.infoValue}>{fechaFormateada}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>🕐 Hora:</Text>
          <Text style={styles.infoValue}>{evento.hora || "No especificada"}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>📍 Ubicación:</Text>
          <Text style={styles.infoValue}>{evento.ubicacion}</Text>
        </View>
      </View>

      <View style={styles.descripcionSection}>
        <Text style={styles.descripcionLabel}>Descripción</Text>
        <Text style={styles.descripcionTexto}>{evento.descripcion || "Sin descripción"}</Text>
      </View>

      <View style={styles.statsSection}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{evento.participantes?.length || 0}</Text>
          <Text style={styles.statLabel}>Participantes</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{evento.comentarios?.length || 0}</Text>
          <Text style={styles.statLabel}>Comentarios</Text>
        </View>
        {evento.calificacionPromedio > 0 && (
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{evento.calificacionPromedio.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Calificación</Text>
          </View>
        )}
      </View>

      <View style={styles.actionsSection}>
        <View style={styles.buttonContainer}>
          <Link href={`/eventos/editar/${id}`} asChild>
            <Button title="Editar Evento" color="#1E3A8A" />
          </Link>
        </View>

        <View style={styles.buttonContainer}>
          <Link href="/eventos" asChild>
            <Button title="Volver a eventos" color="#6B7280" />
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
  header: {
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: "#1E3A8A",
  },
  titulo: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1E3A8A",
    lineHeight: 36,
  },
  infoSection: {
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "flex-start",
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    width: 100,
  },
  infoValue: {
    fontSize: 16,
    color: "#6B7280",
    flex: 1,
  },
  descripcionSection: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
  },
  descripcionLabel: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
  descripcionTexto: {
    fontSize: 16,
    color: "#4B5563",
    lineHeight: 24,
  },
  statsSection: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 24,
    padding: 16,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E3A8A",
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
  actionsSection: {
    marginTop: 8,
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
  errorText: {
    fontSize: 18,
    color: "#EF4444",
    textAlign: "center",
    marginBottom: 20,
  },
});

