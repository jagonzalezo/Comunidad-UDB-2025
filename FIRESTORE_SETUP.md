# Configuración de Firestore - Solución de Problemas

## ⚠️ Problema Común: La aplicación se queda colgada al crear eventos

Esto generalmente se debe a que las **reglas de seguridad de Firestore** están bloqueando las escrituras.

## 🔧 Solución: Configurar Reglas de Firestore

### Paso 1: Ir a Firebase Console
1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto: `comunidad-udb-2025-92333`
3. En el menú lateral, ve a **Firestore Database**
4. Haz clic en la pestaña **"Reglas"** (Rules)

### Paso 2: Configurar Reglas para Desarrollo

Para desarrollo, puedes usar estas reglas (⚠️ **NO usar en producción**):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permitir lectura y escritura en eventos (solo para desarrollo)
    match /eventos/{eventoId} {
      allow read, write: if true;
    }
    
    // Para otras colecciones, denegar por defecto
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Paso 3: Publicar las Reglas
1. Haz clic en **"Publicar"** (Publish)
2. Espera a que se confirmen los cambios

### Paso 4: Verificar que Firestore esté Habilitado
1. En Firebase Console, ve a **Firestore Database**
2. Si ves un botón **"Crear base de datos"**, haz clic en él
3. Selecciona **"Iniciar en modo de prueba"** (para desarrollo)
4. Elige una ubicación (por ejemplo: `us-central` o `southamerica-east1`)
5. Haz clic en **"Habilitar"**

## 🔍 Verificar Errores en la Consola

Si después de configurar las reglas aún hay problemas:

1. Abre la consola de desarrollo (Metro bundler o navegador)
2. Busca mensajes que empiecen con:
   - `❌ Error al crear evento:`
   - `permission-denied`
   - `unavailable`

## 📋 Reglas de Producción (Para más adelante)

Cuando estés listo para producción, usa reglas más seguras:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /eventos/{eventoId} {
      // Permitir lectura a todos los usuarios autenticados
      allow read: if request.auth != null;
      
      // Permitir escritura solo a usuarios autenticados
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null 
        && resource.data.organizadorId == request.auth.uid;
    }
  }
}
```

## 🚨 Errores Comunes

### Error: "permission-denied"
- **Causa**: Las reglas de Firestore no permiten la operación
- **Solución**: Actualiza las reglas como se muestra arriba

### Error: "unavailable" o timeout
- **Causa**: Problemas de conexión a internet o Firestore no habilitado
- **Solución**: 
  - Verifica tu conexión a internet
  - Asegúrate de que Firestore esté habilitado en Firebase Console

### La app se queda colgada sin error
- **Causa**: Generalmente es un problema de permisos que no se está reportando
- **Solución**: 
  - Revisa la consola del navegador/Metro para ver errores
  - Verifica las reglas de Firestore
  - Asegúrate de que Firestore esté habilitado

## 📞 Verificar Estado de Firestore

Para verificar que todo está bien configurado:

1. Ve a Firebase Console → Firestore Database
2. Deberías ver la colección `eventos` (si ya creaste algún evento)
3. Si no existe, está bien, se creará automáticamente al crear el primer evento

