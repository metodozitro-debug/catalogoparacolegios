# PRD

## Problema original
RECURSOS PARA INSTITUCIONES EDUCATIVAS

## Decisiones de arquitectura
- Frontend en React con rutas públicas para Inicio, Catálogo, Novedades, Contacto, Donaciones y Recursos para iglesias cristianas.
- Logo Zitro convertido desde TIFF a PNG para uso principal en el sitio público.
- Backend en FastAPI con MongoDB para usuarios, administradores, recursos, categorías, descargas y contactos.
- Descarga protegida por autenticación: el usuario se registra con nombre, correo, institución y teléfono; su contraseña es su número telefónico.
- Panel administrador con autenticación propia, gestión de recursos, carga/reemplazo de archivos reales, creación de categorías y vistas de usuarios/descargas/contactos.
- Recursos multimedia compatibles con reproducción en línea mediante endpoint de stream y descarga autenticada.
- Integración Google Sheets preparada como estado/configuración pendiente hasta recibir credenciales reales.

## Implementado
- Portal público completo con catálogo filtrable, descargas, novedades, contacto y donaciones.
- Aviso opcional antes de descargar con acceso a donaciones por WhatsApp.
- Página Donaciones con texto institucional profesional y envío directo al asesor por WhatsApp.
- Autenticación de usuarios antes de descargar y registro de descargas en la base de datos.
- Panel administrador funcional con overview, creación de categorías, creación/edición de recursos y carga de archivos reales.
- Soporte para documentos, videos, canciones y podcasts; estos medios pueden reproducirse y descargarse.
- Nueva pestaña externa “Qué es Método Zitro” apuntando a yenniferortiz.com.
- Nueva página interna “Recursos para iglesias cristianas” con base visual, espacio para contenido futuro y catálogo inicial.

## Backlog priorizado
### P0
- Conectar Google Sheets real para sincronizar usuarios, descargas y contactos.
- Permitir cambiar credenciales del administrador temporal desde el panel.
- Añadir gestión de múltiples administradores desde interfaz.

### P1
- Editar/eliminar categorías desde el panel.
- Añadir filtros avanzados y búsqueda dentro del panel administrador.
- Mostrar historial de actividad del administrador y estados de sincronización.
- Cargar más contenidos específicos para iglesias cristianas cuando el cliente los comparta.

### P2
- Modularizar backend en archivos más pequeños.
- Añadir métricas visuales de impacto, conversiones de donación y reportes exportables.
- Mejorar la librería multimedia con carátulas, listas y agrupación por tipo.

## Próximas tareas
1. Recibir Google Client ID, Google Client Secret y Spreadsheet ID.
2. Reemplazar credenciales temporales del admin por las definitivas del cliente.
3. Activar sincronización real con Google Sheets.
4. Extender el panel para múltiples administradores y acciones de edición más profundas.
5. Cargar textos y recursos finales para la sección de iglesias cristianas.
