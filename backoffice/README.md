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

## Backoffice privado V1.1
 
### Actualizar el proyecto existente (no crear otro libro)
 
1. Entra en Apps Script con la cuenta oficial. En el proyecto 502 Tech 34 Registro, sustituye Code.gs (o Registro.gs) por el contenido actual de Registro.gs. Crea un archivo de script **Admin** y pega Admin.gs. Crea un archivo HTML **Backoffice** y pega Backoffice.html. Guarda los tres archivos juntos.
2. En Propiedades del script, mantén SHEET_ID, configura ADMIN_EMAIL con la cuenta oficial y mantén SEND_ACK=false durante las pruebas. No ejecutar instalarRegistro de nuevo.
3. Ejecuta probarAvisoAdministrador desde el editor y verifica el aviso en ambos buzones y la fila Comunicaciones. Si la propia cuenta no recibe/reenvía el mensaje, revisar Gmail y cuota; no asumir que el aviso se entregó.
4. Actualiza la implementación pública existente con **Nueva versión**, conservando su URL /exec y acceso Cualquier usuario. Verifica GET y una prueba de inscripción controlada.
5. Crea una implementación ADICIONAL de aplicación web, con descripción **Backoffice privado**, Ejecutar como Yo (502tech34@gmail.com), Quién tiene acceso **Solo yo**. Abre esa nueva URL /exec añadiendo ?admin=1. No reemplaces la URL pública con esta URL privada.
6. Comprueba que el panel carga con la cuenta oficial y que una ventana privada sin iniciar sesión, o una cuenta distinta, no puede acceder a la ruta admin (incluida la URL pública con ?admin=1). El código exige tanto usuario activo como efectivo iguales al propietario; si Google no expone el usuario activo, el acceso falla de forma cerrada.
7. Prueba un alta manual ficticia, validación y confirmación de estado, sin enviar correo real. Borra exclusivamente las filas de prueba, incluidas las relacionadas en Solicitudes, Profesionales, Inscripciones y Auditoria. Prueba el envío con un correo controlado antes de habilitar los acuses.
 
### Operación diaria
- Alta manual: conserva fecha original, referencia, canal y evidencia de consentimiento. No inventes datos que falten. No guarda el texto completo del correo ni envía correo al guardar. Si el encuentro no consta, deja sin seleccionar: no se genera inscripción hasta tener información suficiente. Se reutiliza una ficha por email; los datos nuevos quedan en Solicitudes y no sobrescriben silenciosamente la ficha.
- Profesionales: validar o dejar pendiente. Inscripciones: confirmar, lista de espera, no admitir o cancelar. Confirmar exige perfil validado, evidencia de consentimiento y modalidad. El envío del correo de confirmación es una acción separada y explícita; se registra en Comunicaciones.
- Para completar una ficha o modalidad, usa Sheets de forma controlada. Si falta un encuentro, registra una nueva solicitud manual cuando exista evidencia, con su referencia propia. Si falta acreditar consentimiento, incorpora la evidencia mediante una nueva solicitud manual documentada; no marques como acreditado sin evidencia.
- Configuración: activar/desactivar avisos al buzón oficial y acuses a participantes; los cambios no generan correos retrospectivos. El panel muestra la cuota de MailApp.
- Se conserva el formato y las ocho pestañas existentes. No se guardan datos personales en GitHub. El código de administración es público, pero el despliegue y el libro son privados. No habilitar otros administradores sin revisar autenticación y permisos.
- Limitaciones: no hay transacciones de base de datos, ni importación automática de Gmail, ni editor de perfil completo, ni gestión de asistentes o instituciones desde la interfaz, ni reintentos automáticos de correo. Si una importación manual queda parcial, revisar el registro antes de repetir. La puesta en producción exige pruebas desde la cuenta propietaria; revisión de RGPD y antispam previa a difusión masiva.

## V1.2 — gestión operativa

Actualiza únicamente **Admin.gs** y **Backoffice.html** en el proyecto Apps Script existente. Código.gs (Registro.gs) no cambia en V1.2. Guarda y edita la implementación **privada** existente: Nueva versión, ejecutar como propietario, acceso Solo yo. Conserva su URL y el parámetro ?admin=1. No hace falta actualizar la implementación pública para estas funciones privadas.

- Profesionales: Ver / editar ficha, solicitudes e inscripciones relacionadas. El correo es la clave de identidad y no se modifica desde el editor ordinario. La edición no altera la evidencia original de las solicitudes. Distribución por área.
- Alta manual: pega el texto del correo y pulsa Extraer campos. Comprueba los campos reconocidos; el reconocimiento es por etiquetas y no utiliza IA ni envía el texto a un tercero. La fecha de recepción se rellena manualmente. El consentimiento detectado nunca se acredita automáticamente. Deja sin marcar encuentros o datos que no consten. Se conserva la referencia original y se genera una referencia determinista para altas sin ella, con comprobación de duplicados.
- Limpieza: el botón Eliminar prueba solo se ofrece para la ficha técnica ficticia inequívocamente marcada (nombre, cuenta oficial y organización de prueba); verifica solicitudes, inscripciones y vínculos antes de eliminar, muestra cantidades y exige escribir ELIMINAR PRUEBA. No elimina la solicitud de prueba personal del responsable ni ninguna ficha real. Antes de borrar, revisa el plan y evita ediciones simultáneas directamente en Sheets. La operación no es transaccional; si falla, revisa las hojas antes de continuar.
- Inscripciones: filtro por encuentro, recuento de confirmadas, edición de modalidad/aportación/asistencia, exportación CSV local de plazas confirmadas. Protege los archivos exportados. No se puede marcar asistencia si la plaza no está confirmada.
- Instituciones y Colaboradores: alta y edición, estado y notas. Los colaboradores se vinculan a profesionales existentes.
- La gestión de correos y acuses sigue siendo independiente. No se envían correos al editar o recuperar solicitudes.
- Pruebas de aceptación: acceso anónimo denegado; extraer correo completo e incompleto; comprobar que una segunda importación de la misma referencia se rechaza; revisar y editar una ficha ficticia; verificar filtros y CSV; revisar vista previa de limpieza y cancelar antes de ejecutar; comprobar que se conservan fichas reales; verificar comunicación de prueba en ambos buzones.
- Pruebas de código: sintaxis de servidor y cliente, extracción completa/incompleta, control de acceso y limpieza con registros simulados. Falta validar la interfaz y las escrituras reales después de desplegar.

## V1.4 — correos con identidad visual y fechas fiables
 
- Sustituye Código.gs por Registro.gs y Admin.gs por la versión actual. Conserva Backoffice.html V1.3. Guarda ambos scripts antes de publicar versiones.
- Desde el editor, ejecuta probarCorreoConfirmacion para recibir una confirmación ficticia en el buzón oficial. No crea registros, no confirma plazas ni altera el historial de comunicaciones; el asunto comienza por [PRUEBA]. Comprueba la visualización y el reenvío.
- Actualiza la implementación privada y la pública existentes seleccionando Nueva versión, sin cambiar sus URL ni permisos. La primera aplica la plantilla de confirmación, la segunda la plantilla de acuse si SEND_ACK está activo y la normalización de identificadores.
- No ejecutar instalarRegistro de nuevo. El código reconoce identificadores yyyy-MM y fechas equivalentes del primer día del mes o del día oficial del encuentro; escribe los nuevos identificadores en formato texto. No modifica automáticamente las celdas históricas. Los identificadores ambiguos o desconocidos bloquean la confirmación y el envío: revisarlos contra la solicitud original.
- Los correos HTML incluyen el contenido equivalente en texto plano, datos del encuentro, modalidad, enlace a su página y calendario para confirmaciones. Los datos se toman del calendario de los tres encuentros publicado en el repositorio. La sede y el acceso no se inventan.
- No se reenvían confirmaciones ya registradas como enviadas o de resultado incierto. Para corregir un correo anterior, revisar primero el registro y contactar manualmente con el destinatario con la fecha verificada.
- Pruebas simuladas: identificadores normales y fechas de Sheets, rechazo de fechas desconocidas, plantillas de los tres eventos, acuse múltiple, escape HTML, bloqueo de eventos no válidos y formato de escritura. Falta prueba real de Gmail y acceso después del despliegue.

## V1.4.1 — faja textil en los correos

El encabezado de confirmación y acuse incluye la faja original de assets/img/faja.svg rasterizada a PNG e incorporada como imagen inline CID. No requiere peticiones externas ni permisos adicionales. Si el cliente de correo oculta imágenes, los datos del encuentro siguen siendo legibles. Actualiza Registro.gs (Código.gs), guarda, ejecuta probarCorreoConfirmacion y comprueba la apariencia. Publica nuevas versiones de ambas implementaciones existentes para aplicar el cambio. Si aún no instalaste V1.4, actualiza también Admin.gs. No requiere cambios de datos ni de Backoffice.html.

## V1.5 — experiencia de comunicación

Actualiza Registro.gs (Código.gs), Admin.gs y Backoffice.html juntos. Guarda y ejecuta probarCorreosComunidad desde el editor con la cuenta oficial: envía tres mensajes [PRUEBA] a ese buzón, sin crear registros ni cambiar estados. Comprueba presentación y enlaces. Actualiza las dos implementaciones existentes, conservando URL y permisos. En Configuración del backoffice activa acuses automáticos cuando las pruebas y la revisión de privacidad y antispam estén superadas; SEND_ACK no se cambia desde GitHub.

Los acuses y confirmaciones incluyen enlaces a los Q Chilero kits públicos de los encuentros registrados. No se adjuntan archivos ni se exige difusión. El acuse no confirma plaza. Si un alta recuperada carece de encuentros documentados, no se inventan ni se añade un kit específico. Desde Gestionar > Comunicar la decisión puedes enviar manualmente un acuse de una solicitud anterior con consentimiento acreditado. No se envían retrospectivamente por activar el ajuste.

No admitido (perfil) y No admitida (plaza) son decisiones diferentes. Tras registrarlas, usa Enviar respuesta de no admisión en el paso 4. No se envía al cambiar el estado, no incluye kit ni calendario y no comunica razones inventadas. La no admisión general se bloquea si hay plazas confirmadas. Comprueba los demás estados antes de comunicar. Los intentos se registran en Comunicaciones y se bloquean repeticiones cuando consta Enviado, En curso o Resultado incierto. Ante resultado incierto, revisar el buzón manualmente. El envío depende de cuota y disponibilidad de Gmail; no garantiza entrega. Pruebas de plantillas y cola simuladas, pendiente despliegue y verificación real.

## V1.6 — instituciones y fichas de colaboración

- Actualiza Código.gs (Registro.gs), Admin.gs y Backoffice.html juntos en el proyecto Apps Script existente. Guarda los archivos.
- Ejecuta `prepararInstituciones` desde el editor con la cuenta propietaria. Crea únicamente SolicitudesInstitucionales y FichasColaboracion en el mismo libro, comprueba sus cabeceras y activa INST_READY. No vuelvas a ejecutar el instalador general. No modifica filas preexistentes.
- Actualiza ambas implementaciones existentes (pública y privada) con Nueva versión y los permisos anteriores. El formulario institucional de la web detecta si el endpoint soporta instituciones; hasta entonces conserva la alternativa de correo. Si no puede verificar el resultado de un POST, muestra error y permite reintentar con la misma referencia; no envía automáticamente por otro canal. Asegúrate de sincronizar el alojamiento con GitHub.
- La propuesta inicial se registra con referencia INST, fecha, contacto, cargo, institución, email, formas de interés, mensaje, consentimiento y estado del acuse. SEND_ACK controla ambos acuses, ADMIN_EMAIL ambos avisos. No se crea una alianza, no se publica el logo ni se crea un profesional automáticamente.
- En el módulo Instituciones, vincula cada propuesta a una institución existente o crea una nueva. Abre Gestionar y prepara una ficha desde la propuesta o crea una ficha nueva. Se admiten varias fichas por institución. Los contactos quedan conservados en las propuestas y fichas, sin sobrescribir los originales.
- La ficha recoge alcance general o encuentros específicos, sede, formas de colaboración, aportaciones, autorización escrita de nombre/logo, conformidades, evidencia, estado y próxima acción. Los estados Acordada/En ejecución/Finalizada requieren aportaciones, responsables, fechas y evidencia; acoger requiere sede y encuentro. No hay firma electrónica ni publicación automática de aliados. Para varias sedes, crea una ficha por acuerdo o sede.
- El registro sigue siendo privado. Las pruebas simuladas cubren validación, consentimiento, idempotencia, autorización, alta separada, vinculación y evidencia del acuerdo. Antes de difusión, comprobar el formulario publicado con datos ficticios controlados, aviso y acuse, acceso privado, conservación del libro y política de privacidad. No borrar filas reales. La entrega de correo depende de Gmail y su cuota.

## V1.7 — tres formas de sumar

### Despliegue
1. Actualizar Código.gs (Registro.gs), Admin.gs y Backoffice.html juntos. Guardar.
2. Ejecutar `prepararInstituciones` desde el editor con la cuenta propietaria. Crea SolicitudesInstitucionales, FichasColaboracion, SolicitudesColaboradores y SolicitudesRecurrentes si no existen; amplía únicamente las cabeceras compatibles y conserva las filas. No ejecutar instalarRegistro. Activa ECO_READY al terminar.
3. Publicar nuevas versiones de las dos implementaciones existentes, conservando URL y acceso Cualquier usuario para la pública y Solo yo para la privada. Sincronizar la web con el repositorio. Antes de que el endpoint anuncie ecosistema=true, los nuevos formularios conservan una alternativa de correo con referencia; no dan por enviado un mensaje preparado. No se repite por otro canal un POST de resultado incierto.
4. Verificar los cuatro formularios en el dominio real con datos ficticios controlados y revisar los acuses, avisos y acceso privado. SEND_ACK y ADMIN_EMAIL conservan su valor.

### Operación
- Participación: se mantiene el formulario original con preselección del encuentro. El formulario abreviado de retorno solo recoge correo, fechas, modalidad y consentimiento. El servidor no revela si existe un perfil; guarda la petición por separado. Inicio muestra solicitudes recurrentes. Verificar con el interesado y documentar evidencia antes de vincular a un perfil validado; solo se crean inscripciones pendientes que aún no existen. No se admiten plazas automáticamente.
- Colaboradores: colabora.html admite misiones concretas desde cualquier país. No exige ser participante. Las solicitudes se guardan en SolicitudesColaboradores; en Inicio y Colaboradores se gestiona conversación, estado, tarea y próxima fecha. Solo si se verifica que es la misma persona puede vincularse manualmente al perfil profesional de correo coincidente. No da acceso al encuentro ni a datos de terceros. La logística presencial se acuerda según disponibilidad.
- Instituciones: formulario inicial de contacto, motivación, intereses y aceptación expresa de principios versionados. Las propuestas antiguas sin aceptación requieren acreditarla con evidencia antes de vincular. La ficha de colaboración es interna, posterior a la conversación. Para pasar a Acordada/En ejecución/Finalizada requiere aportaciones, conformidades, evidencia de acuerdo y de aceptación de principios; la publicación de nombre/logo requiere autorización escrita. No se publica automáticamente ningún aliado ni se concede acceso a los datos.
- Las nuevas modalidades de acuse usan la identidad visual y enlaces al Q Chilero kit, y quedan registradas. El envío depende de la configuración y cuota de Gmail. La aceptación de principios no equivale a firma electrónica, ni se ha automatizado la comprobación reputacional.
- Pruebas simuladas: 20 comprobaciones de recepción, consentimiento/principios, deduplicación, acceso privado, separación de roles, retorno verificado, acuerdo con evidencia y presencia de los formularios; sintaxis JS/Apps Script. Pendiente comprobar migración, interfaz y correos en Google y web reales.
