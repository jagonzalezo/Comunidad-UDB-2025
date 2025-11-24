import { Link, router } from "expo-router";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, Button, FlatList, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { db } from "../../config/firebase";

export default function EventosScreen() {
  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarEventos();
  }, []);

  const cargarEventos = async () => {
    try {
      const eventosRef = collection(db, "eventos");
      const q = query(eventosRef, orderBy("fechaHora", "asc"));
      const querySnapshot = await getDocs(q);
      
      const eventosData = [];
      querySnapshot.forEach((doc) => {
        eventosData.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      setEventos(eventosData);
    } catch (error) {
      console.error("Error al cargar eventos:", error);
    } finally {
      setCargando(false);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "Fecha no disponible";
    const fechaObj = fecha.toDate ? fecha.toDate() : new Date(fecha);
    return fechaObj.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const renderEvento = ({ item }) => {
    const fechaFormateada = item.fechaHora ? formatearFecha(item.fechaHora) : item.fecha;
    
    return (
      <TouchableOpacity
        style={styles.eventoCard}
        onPress={() => router.push(`/eventos/${item.id}`)}
      >
        <Text style={styles.eventoTitulo}>{item.titulo}</Text>
        <Text style={styles.eventoFecha}>📅 {fechaFormateada} - {item.hora}</Text>
        <Text style={styles.eventoUbicacion}>📍 {item.ubicacion}</Text>
        {item.descripcion && (
          <Text style={styles.eventoDescripcion} numberOfLines={2}>
            {item.descripcion}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  if (cargando) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#1E3A8A" />
        <Text style={styles.cargandoTexto}>Cargando eventos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Eventos Comunitarios 📅</Text>
        <Text style={styles.subtitle}>Explora los eventos próximos y pasados</Text>
      </View>

      {eventos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No hay eventos disponibles</Text>
          <Text style={styles.emptySubtext}>¡Crea el primer evento!</Text>
        </View>
      ) : (
        <FlatList
          data={eventos}
          renderItem={renderEvento}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshing={cargando}
          onRefresh={cargarEventos}
        />
      )}

      <View style={styles.buttonContainer}>
        <Link href="/eventos/crear" asChild>
          <Button title="Crear Nuevo Evento" color="#1E3A8A" />
        </Link>
      </View>

      <View style={styles.buttonContainer}>
        <Link href="/" asChild>
          <Button title="Volver al inicio" color="#6B7280" />
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    padding: 20,
    paddingTop: 40,
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#1E3A8A",
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
  },
  listContainer: {
    padding: 16,
  },
  eventoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eventoTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 8,
  },
  eventoFecha: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 4,
  },
  eventoUbicacion: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 8,
  },
  eventoDescripcion: {
    fontSize: 14,
    color: "#4B5563",
    lineHeight: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  cargandoTexto: {
    marginTop: 12,
    fontSize: 16,
    color: "#6B7280",
  },
});
