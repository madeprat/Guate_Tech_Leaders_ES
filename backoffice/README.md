# 502 Tech 34 — Registro V1.0 (Google Sheets)
 
## Activación (cuenta del proyecto)
 
No crear el libro en una cuenta personal distinta. El instalador comprueba que la cuenta efectiva sea 502tech34@gmail.com.
 
1. Inicia sesión exclusivamente en **502tech34@gmail.com** y abre https://script.google.com/ .
2. Crea un proyecto llamado **502 Tech 34 Registro**. Sustituye el contenido de Code.gs por [Registro.gs](Registro.gs). Guarda.
3. Ejecuta `instalarRegistro` y autoriza los permisos solicitados por Google. En el registro de ejecución aparece la URL del libro privado **502 Tech 34 Management**. El instalador es repetible; no crea otro libro mientras se conserve SHEET_ID en las propiedades del proyecto.
4. Verifica que el libro no está compartido públicamente. Activa MFA y restringe los colaboradores a quienes realmente gestionan solicitudes.
5. En Apps Script, **Implementar > Nueva implementación > Aplicación web**, ejecutar como propietario, acceso **Cualquier persona** (anónimo). Copia la URL terminada en /exec. No uses /dev. Si la cuenta no permite acceso anónimo, no actives esta integración.
6. Comprueba el endpoint /exec en una ventana privada: debe responder JSON con service y version. Esta prueba solo comprueba disponibilidad, no escritura ni CORS.
7. Configura temporalmente la URL en `CONFIG.registroGoogle` de `assets/site.js` en una copia de pruebas de la web. Haz una solicitud desde el navegador, con datos ficticios identificables y correo controlado por el proyecto. El acuse por correo está desactivado inicialmente.
8. Verifica el resultado en el navegador (solicitud recibida, referencia coincidente), en Solicitudes (Procesada), Profesionales (Pendiente) e Inscripciones (una por encuentro). Repite exactamente el mismo POST con la misma referencia: no debe duplicar registros. Prueba también la validación de campos, un envío inválido, y selección múltiple. Si el navegador no puede leer la respuesta JSON por CORS o por redirecciones de Google, NO activar en producción: revisar transporte (POST con respuesta visible o proxy del alojamiento). No usar mode:no-cors para simular una confirmación.
9. Elimina las filas de prueba de las hojas relacionadas. Ejecuta `activarAcuses` únicamente tras verificar la privacidad, los permisos, las cuotas y las medidas antispam; repite una prueba con un correo propio. `desactivarAcuses` suspende los envíos. No hace falta volver a desplegar por este cambio de propiedades.
10. Una vez superadas las pruebas, configura `CONFIG.registroGoogle` en producción y verifica una inscripción completa desde allí. En caso de incidencia, vacía la configuración para volver al envío manual por correo.
 
## Operación
- **Profesionales**: una ficha por correo normalizado. Revisar y actualizar el perfil manualmente si una nueva solicitud contiene datos diferentes.
- **Inscripciones**: una por profesional y encuentro, pendiente de decisión. Revisar modalidad o cambios en una solicitud posterior desde Solicitudes. Confirmar o rechazar manualmente y comunicar por correo; cambiar el estado no dispara todavía una comunicación.
- **Solicitudes**: registro de las solicitudes recibidas, huella de idempotencia, JSON original, estado de procesamiento y acuse. Una solicitud Recibida sin Procesada requiere revisión o reintento con la misma referencia.
- **Encuentros**: tres fechas de 2027. Instituciones, Colaboradores y Comunicaciones: estructura inicial. Auditoria: registro de altas, no auditoría integral de ediciones manuales.
- Si el correo falla o se supera la cuota, la solicitud sigue guardada. Revisar la columna Estado acuse y enviar manualmente cuando proceda.
- El endpoint solo admite altas de participación; otros formularios conservan el envío anterior. No ofrece lectura de datos.
- La referencia de una solicitud es idempotente; un correo + encuentro no se duplica. No hay transacciones de base de datos, pero el bloqueo de script y los reintentos permiten recuperar la mayoría de escrituras parciales.
 
## Seguridad y límites
- El repositorio es público: no introducir ID del libro, datos reales, credenciales ni secretos. La URL pública /exec no es una credencial.
- El endpoint valida campos, tamaños y valores permitidos, limita altas por hora (40 globales, 3 por correo) y neutraliza fórmulas en valores de usuario. Estos controles básicos no equivalen a CAPTCHA ni verificación de correo: un atacante puede agotar el límite; antes de difusión masiva valorar protección adicional y monitorización.
- No publicar el libro como CSV, ni compartirlo mediante enlace abierto. El código y los datos permanecen separados.
- Revisar la base jurídica, la información de privacidad, las condiciones de Google y el contrato de tratamiento aplicable antes de recoger datos reales. Establecer periodos de conservación, borrado (incluido JSON y copias) y control de accesos. No hay una política de retención automática en V1.
- Cuotas gratuitas de Apps Script y Gmail sujetas a cambios. Ver https://developers.google.com/apps-script/guides/services/quotas .
 
## Alcance pendiente
Panel web privado, aprobación y confirmación automáticas, gestión de formularios institucionales, cambios de modalidad por interesado, recordatorios, asistencia, informes y auditoría de ediciones. El registro no se considera operativo hasta desplegarlo y probarlo desde el dominio real.

## Aviso de nuevas solicitudes al responsable (V1.0.1)
 
- En el proyecto Apps Script existente, sustituye el contenido de Code.gs por la versión actual de Registro.gs. No crees otro proyecto ni ejecutes el instalador de nuevo.
- En Configuración del proyecto > Propiedades del script añade ADMIN_EMAIL con la dirección privada del responsable. No incluirla en GitHub. Mantén SHEET_ID y SEND_ACK sin cambios. El aviso incluye referencia y enlace al libro privado, no los datos del inscrito. El destinatario debe tener acceso autorizado al libro.
- Ejecuta probarAvisoAdministrador desde el editor y comprueba la recepción y la fila PRUEBA-ADMIN en Comunicaciones. Si falla, revisa autorización y cuota de MailApp.
- En Gestionar implementaciones, edita la implementación existente y selecciona Nueva versión; mantén ejecutar como propietario y acceso Cualquier usuario. Verifica que la URL /exec no cambia.
- El aviso es independiente del acuse al participante. El registro queda almacenado incluso si el aviso falla; revisa Comunicaciones. No se envían avisos retrospectivos ni al repetir una referencia ya procesada. El envío no tiene garantía de entrega y comparte cuota con los acuses.
- Para habilitar el acuse al participante, ejecuta activarAcuses solo tras comprobar las condiciones de privacidad, cuota y controles antispam; haz una nueva inscripción controlada. Las solicitudes anteriores requieren confirmación manual.
