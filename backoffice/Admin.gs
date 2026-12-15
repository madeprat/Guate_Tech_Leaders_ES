/* Administración privada: mismo proyecto Apps Script, despliegue exclusivo del propietario. */
function exigirAdmin_(){
  const active=String(Session.getActiveUser().getEmail()||'').toLowerCase();
  const effective=String(Session.getEffectiveUser().getEmail()||'').toLowerCase();
  if(active!==GTL.owner||effective!==GTL.owner)throw Error('Acceso denegado');
}
function adminLibro_(){exigirAdmin_();return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));}
function adminBloqueo_(fn){exigirAdmin_();const lock=LockService.getScriptLock();lock.waitLock(15000);try{return fn(adminLibro_());}finally{lock.releaseLock();}}
function adminFecha_(d){return d instanceof Date?Utilities.formatDate(d,'Europe/Madrid','dd/MM/yyyy HH:mm'):String(d||'');}
function adminJson_(v){try{return JSON.parse(v)||{};}catch(e){return {};}}
function adminDatos(){
  const ss=adminLibro_();
  const people=rows_(ss.getSheetByName('Profesionales'));
  const requests=rows_(ss.getSheetByName('Solicitudes'));
  const registrations=rows_(ss.getSheetByName('Inscripciones'));
  const comm=rows_(ss.getSheetByName('Comunicaciones'));
  const audit=rows_(ss.getSheetByName('Auditoria'));
  const solicit=requests.map(r=>{const d=adminJson_(r[7]);return {ref:String(r[0]),fecha:adminFecha_(r[1]),email:String(r[2]),proceso:String(r[4]),acuse:String(r[5]),pid:String(r[6]),origen:d.canal||'Web',consentimiento:adminConsentimiento_(r,audit),evidencia:adminEvidencia_(r,audit),encuentros:Array.isArray(d.encuentros)?d.encuentros:[],nombre:String(d.nombre||''),cargo:String(d.cargo||''),perfil:String(d.perfil||''),modalidad:String(d.modalidad||'')};});
  const prof=people.map(r=>({id:String(r[0]),fecha:adminFecha_(r[1]),nombre:String(r[2]),email:String(r[3]),cargo:String(r[4]),org:String(r[5]),area:String(r[6]),origen:String(r[7]),vinculo:String(r[8]),perfil:String(r[9]),residencia:String(r[10]),estado:String(r[11]),consentimiento:solicit.some(s=>s.pid===String(r[0])&&s.consentimiento)}));
  const ins=registrations.map(r=>({id:String(r[0]),pid:String(r[1]),evento:String(r[2]),modalidad:String(r[3]),aporte:String(r[4]),estado:String(r[5]),fecha:adminFecha_(r[6]),ref:String(r[7]),asistencia:String(r[8])}));
  const instituciones=rows_(ss.getSheetByName('Instituciones')).filter(r=>r[0]).map(r=>({id:String(r[0]),nombre:String(r[1]),contacto:String(r[2]),email:String(r[3]),estado:String(r[4]),notas:String(r[5])}));
  const colaboradores=rows_(ss.getSheetByName('Colaboradores')).filter(r=>r[0]).map(r=>({pid:String(r[0]),tipo:String(r[1]),estado:String(r[2]),notas:String(r[3])}));
  const instReady=!!ss.getSheetByName('SolicitudesInstitucionales')&&!!ss.getSheetByName('FichasColaboracion');
  const propuestas=instReady?rows_(ss.getSheetByName('SolicitudesInstitucionales')).map(r=>({ref:String(r[0]),fecha:adminFecha_(r[1]),organizacion:String(r[2]),contacto:String(r[3]),cargo:String(r[4]),email:String(r[5]),formas:String(r[6]),mensaje:String(r[7]),consent:String(r[8]),estado:String(r[10]),orgId:String(r[11]),acuse:String(r[12]),web:String(r[13]||''),principios:String(r[14]||''),proxima:String(r[15]||''),fechaProxima:r[16] instanceof Date?Utilities.formatDate(r[16],'Europe/Madrid','yyyy-MM-dd'):String(r[16]||'')})):[];
  const fichas=instReady?rows_(ss.getSheetByName('FichasColaboracion')).map(r=>{const keys=['id','orgId','contacto','cargo','email','formas','encuentros','sede','logo','evidenciaLogo','aportaInstitucion','aportaIniciativa','conformidadInstitucion','fechaInstitucion','conformidadIniciativa','fechaIniciativa','evidenciaAcuerdo','estado','proxima','fechaProxima','actualizacion','evidenciaPrincipios'];return Object.fromEntries(keys.map((k,i)=>[k,[13,15,19].includes(i)&&r[i] instanceof Date?Utilities.formatDate(r[i],'Europe/Madrid','yyyy-MM-dd'):i===20?adminFecha_(r[i]):String(r[i]||'')]));}):[];
  const colReady=!!ss.getSheetByName('SolicitudesColaboradores');
  const propuestasCol=colReady?rows_(ss.getSheetByName('SolicitudesColaboradores')).map(r=>({ref:String(r[0]),fecha:adminFecha_(r[1]),nombre:String(r[2]),email:String(r[3]),pais:String(r[4]),perfil:String(r[5]),misiones:String(r[6]),encuentro:eventoId_(r[7])||String(r[7]),aporte:String(r[8]),consent:String(r[9]),principios:String(r[10]),estado:String(r[12]),proxima:String(r[13]),fechaProxima:r[14] instanceof Date?Utilities.formatDate(r[14],'Europe/Madrid','yyyy-MM-dd'):String(r[14]||''),acuse:String(r[15]),pid:String(r[16]||'')})):[];
  const retReady=!!ss.getSheetByName('SolicitudesRecurrentes');
  const retornos=retReady?rows_(ss.getSheetByName('SolicitudesRecurrentes')).map(r=>({ref:String(r[0]),fecha:adminFecha_(r[1]),email:String(r[2]),encuentros:String(r[3]).split(',').map(x=>x.trim()),modalidad:String(r[4]),estado:String(r[7]),evidencia:String(r[8]),pid:String(r[9]),acuse:String(r[10])})):[];
  return {prof,ins,solicit,instituciones,colaboradores,instReady,propuestas,fichas,colReady,propuestasCol,retReady,retornos,comm:comm.slice().reverse().map(r=>({fecha:adminFecha_(r[0]),ref:String(r[1]),tipo:String(r[2]),estado:String(r[3])})),eventos:GTL.events,areas:GTL.areas,modes:GTL.modes,origins:GTL.origins,links:GTL.links.filter(v=>!v.includes('transición laboral')),config:{admin:PropertiesService.getScriptProperties().getProperty('ADMIN_EMAIL')||'',ack:PropertiesService.getScriptProperties().getProperty('SEND_ACK')==='true',cuota:MailApp.getRemainingDailyQuota()},url:ss.getUrl()};
}
function adminImportar(p){
  return adminBloqueo_(ss=>{
    p=p||{};function f(k,max,req){const v=String(p[k]||'').trim();if(v.length>max||(req&&!v))throw Error('Revisa el campo '+k);return v;}
    const nombre=f('nombre',120,true),email=f('email',160,true).toLowerCase(),cargo=f('cargo',120,false),organizacion=f('organizacion',120,false),area=f('area',100,false),origen=f('origen',80,false),vinculo=f('vinculo',200,false),perfil=f('perfil',500,false),residencia=f('residencia',30,false),modalidad=f('modalidad',50,false),aporte=f('aporte',400,false),canal=f('canal',30,true),consentimiento=f('consentimiento',30,true),evidencia=f('evidencia',500,false),fecha=f('fecha',10,true);
    if(!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)||!['Correo','Invitación directa','Otro'].includes(canal)||!['Acreditado','Pendiente'].includes(consentimiento)||(consentimiento==='Acreditado'&&!evidencia)||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(fecha))throw Error('Revisa email, fecha, canal o evidencia de consentimiento');
    const when=new Date(fecha+'T12:00:00+01:00');
    if(isNaN(when.getTime())||when>new Date(Date.now()+86400000))throw Error('Fecha no válida');
    const eventos=[...new Set(Array.isArray(p.eventos)?p.eventos:[])].sort();
    if(eventos.some(e=>!Object.prototype.hasOwnProperty.call(GTL.events,e))||(modalidad&&!GTL.modes.includes(modalidad)))throw Error('Encuentro o modalidad no válidos');
    const ref=f('ref',40,false)||'MAN-'+hash_(JSON.stringify([email,fecha,canal,eventos,modalidad,perfil,aporte,evidencia,consentimiento])).slice(0,32);
    if(!/^[A-Za-z0-9-]{4,40}$/.test(ref))throw Error('Referencia no válida');
    const req=ss.getSheetByName('Solicitudes'),prof=ss.getSheetByName('Profesionales'),ins=ss.getSheetByName('Inscripciones'),audit=ss.getSheetByName('Auditoria');
    const prior=rows_(req).find(r=>String(r[0])===ref);
    if(prior)throw Error('La referencia ya existe. Consulta el registro antes de volver a importar.');
    const person=rows_(prof).find(r=>String(r[3]).toLowerCase()===email);
    const pid=person?String(person[0]):'PRO-'+Utilities.getUuid();
    if(!person)append_(prof,[pid,when,nombre,email,cargo,organizacion,area,origen,vinculo,perfil,residencia,'Pendiente']);
    const d={ref,nombre,email,cargo,organizacion,area,origen,vinculo,perfil,residencia,modalidad,aporte,canal,consentimiento,evidencia,encuentros:eventos};
    const payload=JSON.stringify(d);
    const n=append_(req,[ref,when,email,hash_(payload),'Recibida','No enviado',pid,payload]);
    const old=rows_(ins);
    eventos.forEach(ev=>{if(!old.some(r=>r[1]===pid&&r[2]===ev))append_(ins,['INS-'+Utilities.getUuid(),pid,ev,modalidad,aporte,'Pendiente',when,ref,'Pendiente']);});
    append_(audit,[new Date(),ref,'Alta manual · '+canal]);
    req.getRange(n,5).setValue('Procesada');
    SpreadsheetApp.flush();return {ok:true,ref,pid,existente:!!person};
  });
}
function adminPerfil(id,estado){
 return adminBloqueo_(ss=>{
   if(!['Pendiente','Validado','No admitido','Baja'].includes(estado))throw Error('Estado inválido');
   const sh=ss.getSheetByName('Profesionales'),i=rows_(sh).findIndex(r=>r[0]===id);if(i<0)throw Error('Profesional no encontrado');
   sh.getRange(i+2,12).setValue(estado);append_(ss.getSheetByName('Auditoria'),[new Date(),id,'Perfil · '+estado]);return true;
 });
}
function adminInscripcion(id,estado){
 return adminBloqueo_(ss=>{
   if(!['Pendiente','Confirmada','Lista de espera','No admitida','Cancelada'].includes(estado))throw Error('Estado inválido');
   const sh=ss.getSheetByName('Inscripciones'),rr=rows_(sh),i=rr.findIndex(r=>r[0]===id);if(i<0)throw Error('Inscripción no encontrada');
   if(estado==='Confirmada'){
     const p=rows_(ss.getSheetByName('Profesionales')).find(r=>r[0]===rr[i][1]);
     const cons=adminConsentimientoIns_(ss,rr[i]);
     if(!p||p[11]!=='Validado'||!cons)throw Error('Antes de confirmar, valida el perfil y acredita el tratamiento de datos.');
     if(!GTL.modes.includes(String(rr[i][3])))throw Error('Completa la modalidad en Sheets antes de confirmar.');
     if(!eventoId_(rr[i][2]))throw Error('Encuentro no identificado. Revisa el ID antes de confirmar.');
   }
   sh.getRange(i+2,6).setValue(estado);append_(ss.getSheetByName('Auditoria'),[new Date(),id,'Inscripción · '+estado]);return true;
 });
}
function adminConfirmarCorreo(id){
 return adminBloqueo_(ss=>{
   const ins=rows_(ss.getSheetByName('Inscripciones')).find(r=>r[0]===id);
   if(!ins||ins[5]!=='Confirmada')throw Error('Confirma primero la inscripción.');
   const p=rows_(ss.getSheetByName('Profesionales')).find(r=>r[0]===ins[1]);
   if(!p||p[11]!=='Validado')throw Error('El perfil no está validado.');
   const consent=adminConsentimientoIns_(ss,ins);
   if(!consent)throw Error('Falta acreditar el tratamiento de datos.');
   const eventId=eventoId_(ins[2]);
   if(!eventId)throw Error('Encuentro no identificado. Revisa el ID en Inscripciones antes de enviar.');
   const message=correoParticipante_('confirmacion',String(p[3]),String(p[2]),String(ins[7]),[eventId],String(ins[3]));
   const comm=ss.getSheetByName('Comunicaciones'),tipo='Confirmación de plaza · '+eventId;
   if(rows_(comm).some(r=>r[1]===id&&String(r[2]).startsWith('Confirmación de plaza · ')&&['Enviado','En curso','Resultado incierto'].includes(r[3])))throw Error('Ya existe un intento de envío. Revisa Comunicaciones antes de repetir.');
   if(MailApp.getRemainingDailyQuota()<1)throw Error('Cuota de correo agotada.');
   const n=append_(comm,[new Date(),id,tipo,'En curso']);SpreadsheetApp.flush();
   try{
     MailApp.sendEmail(message);
     comm.getRange(n,4).setValue('Enviado');append_(ss.getSheetByName('Auditoria'),[new Date(),id,'Confirmación enviada']);return true;
   }catch(e){comm.getRange(n,4).setValue('Resultado incierto');throw Error('No se pudo verificar el envío. Revisa el buzón antes de repetir.');}
 });
}
function adminConfig(p){
 exigirAdmin_();const props=PropertiesService.getScriptProperties();
 if(p&&typeof p.ack==='boolean')props.setProperty('SEND_ACK',String(p.ack));
 if(p&&p.aviso===true)props.setProperty('ADMIN_EMAIL',GTL.owner);
 if(p&&p.aviso===false)props.deleteProperty('ADMIN_EMAIL');
 return true;
}

/* V1.2: operaciones administrativas, nunca invocables sin comprobar identidad. */
function adminTexto_(value,max,required){const v=String(value==null?'':value).trim();if(v.length>max||(required&&!v))throw Error('Campo obligatorio o demasiado largo');return v;}
function adminEditarProfesional(id,p){
 return adminBloqueo_(ss=>{
  const sh=ss.getSheetByName('Profesionales'),all=rows_(sh),i=all.findIndex(r=>r[0]===id);if(i<0)throw Error('Ficha no encontrada');
  const r=all[i];p=p||{};
  // El correo es la clave de identidad; no cambiarlo desde edición ordinaria.
  const values=[adminTexto_(p.nombre,120,true),r[3],adminTexto_(p.cargo,120,false),adminTexto_(p.org,120,false),adminTexto_(p.area,100,false),adminTexto_(p.origen,80,false),adminTexto_(p.vinculo,200,false),adminTexto_(p.perfil,500,false),adminTexto_(p.residencia,30,false)];
  if(values[4]&&!GTL.areas.includes(values[4])&&values[4]!==String(r[6]))throw Error('Área inválida');
  sh.getRange(i+2,3,1,9).setValues([values.map(cell_)]);append_(ss.getSheetByName('Auditoria'),[new Date(),id,'Ficha profesional editada']);return true;
 });
}
function adminEditarInscripcion(id,p){
 return adminBloqueo_(ss=>{
  const sh=ss.getSheetByName('Inscripciones'),rr=rows_(sh),i=rr.findIndex(r=>r[0]===id);if(i<0)throw Error('Inscripción no encontrada');
  const r=rr[i];p=p||{};const mode=adminTexto_(p.modalidad,50,false),aporte=adminTexto_(p.aporte,400,false),asistencia=adminTexto_(p.asistencia,30,true);
  if((mode&&!GTL.modes.includes(mode))||!['Pendiente','Asistió','No asistió'].includes(asistencia))throw Error('Modalidad o asistencia no válidas');
  if(r[5]==='Confirmada'&&!mode)throw Error('Una plaza confirmada requiere modalidad');
  if(asistencia!=='Pendiente'&&r[5]!=='Confirmada')throw Error('Solo se puede marcar asistencia en plazas confirmadas');
  sh.getRange(i+2,4,1,2).setValues([[cell_(mode),cell_(aporte)]]);sh.getRange(i+2,9).setValue(asistencia);append_(ss.getSheetByName('Auditoria'),[new Date(),id,'Modalidad / asistencia editada']);return true;
 });
}
function adminPlanPrueba_(ss,id){
 const p=rows_(ss.getSheetByName('Profesionales')).find(r=>r[0]===id);
 if(!p||p[2]!=='PRUEBA TECNICA 502'||String(p[3]).toLowerCase()!==GTL.owner||p[5]!=='PRUEBA - ELIMINAR')throw Error('Solo se admite el registro técnico ficticio identificado por sus tres marcas.');
 const req=rows_(ss.getSheetByName('Solicitudes')).filter(r=>r[6]===id||String(r[2]).toLowerCase()===GTL.owner);
 if(!req.length||req.some(r=>{const d=adminJson_(r[7]);return r[6]!==id||d.nombre!=='PRUEBA TECNICA 502'||d.organizacion!=='PRUEBA - ELIMINAR';}))throw Error('Existen solicitudes no identificadas inequívocamente como pruebas; no se borrará nada.');
 const refs=new Set(req.map(r=>String(r[0]))),ins=rows_(ss.getSheetByName('Inscripciones')).filter(r=>r[1]===id||refs.has(String(r[7])));
 if(ins.some(r=>r[1]!==id||!refs.has(String(r[7]))||r[5]!=='Pendiente'||r[8]!=='Pendiente'))throw Error('Hay inscripciones no ficticias, confirmadas o con asistencia. Limpieza bloqueada.');
 if(rows_(ss.getSheetByName('Colaboradores')).some(r=>r[0]===id))throw Error('El registro está vinculado a colaboradores.');
 const ids=new Set([id,...refs,...ins.map(r=>String(r[0]))]);
 const targets={Profesionales:r=>r[0]===id,Solicitudes:r=>refs.has(String(r[0])),Inscripciones:r=>ins.some(i=>i[0]===r[0]),Comunicaciones:r=>ids.has(String(r[1])),Auditoria:r=>ids.has(String(r[1]))};
 const plan={};Object.keys(targets).forEach(name=>{plan[name]=rows_(ss.getSheetByName(name)).map((r,i)=>targets[name](r)?i+2:0).filter(Boolean);});
 return plan;
}
function adminVistaLimpieza(id){return adminBloqueo_(ss=>{const plan=adminPlanPrueba_(ss,id);return Object.fromEntries(Object.entries(plan).map(([k,v])=>[k,v.length]));});}
function adminLimpiarPrueba(id,confirmacion){
 return adminBloqueo_(ss=>{
  if(confirmacion!=='ELIMINAR PRUEBA')throw Error('Confirmación incorrecta');
  const plan=adminPlanPrueba_(ss,id);
  ['Comunicaciones','Auditoria','Inscripciones','Solicitudes','Profesionales'].forEach(name=>{const sh=ss.getSheetByName(name);plan[name].sort((a,b)=>b-a).forEach(n=>sh.deleteRow(n));});
  append_(ss.getSheetByName('Auditoria'),[new Date(),'LIMPIEZA-TECNICA','Eliminación controlada de datos ficticios']);
  SpreadsheetApp.flush();return Object.fromEntries(Object.entries(plan).map(([k,v])=>[k,v.length]));
 });
}
function adminGuardarInstitucion(p){
 return adminBloqueo_(ss=>{
  p=p||{};const id=adminTexto_(p.id,60,false),nombre=adminTexto_(p.nombre,160,true),contacto=adminTexto_(p.contacto,120,false),email=adminTexto_(p.email,160,false),estado=adminTexto_(p.estado,40,true),notas=adminTexto_(p.notas,1000,false);
  if(!['Identificada','En conversación','Colabora','No activa'].includes(estado)||(email&&!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)))throw Error('Estado o correo inválido');
  const sh=ss.getSheetByName('Instituciones'),i=rows_(sh).findIndex(r=>r[0]===id),key=id||'ORG-'+Utilities.getUuid(),row=[key,nombre,contacto,email,estado,notas];
  if(id&&i<0)throw Error('Institución no encontrada');
  if(i>=0)sh.getRange(i+2,1,1,row.length).setValues([row.map(cell_)]);else append_(sh,row);
  append_(ss.getSheetByName('Auditoria'),[new Date(),key,'Institución guardada']);return true;
 });
}
function adminGuardarColaborador(p){
 return adminBloqueo_(ss=>{
  p=p||{};const pid=adminTexto_(p.pid,60,true),tipo=adminTexto_(p.tipo,80,true),estado=adminTexto_(p.estado,40,true),notas=adminTexto_(p.notas,1000,false);
  if(!rows_(ss.getSheetByName('Profesionales')).some(r=>r[0]===pid))throw Error('Profesional no encontrado');
  if(!['Propuesto','En conversación','Activo','No activo'].includes(estado))throw Error('Estado inválido');
  const sh=ss.getSheetByName('Colaboradores'),i=rows_(sh).findIndex(r=>r[0]===pid&&r[1]===tipo),row=[pid,tipo,estado,notas];
  if(i>=0)sh.getRange(i+2,1,1,row.length).setValues([row.map(cell_)]);else append_(sh,row);
  append_(ss.getSheetByName('Auditoria'),[new Date(),pid,'Colaboración guardada']);return true;
 });
}

/* V1.3: acreditar una solicitud sin modificar su contenido original ni su huella. */
const GTL_EVIDENCIA='Consentimiento acreditado · ';
function adminEvidencia_(r,audit){
 const d=adminJson_(r[7]);
 const rec=audit.slice().reverse().find(a=>String(a[1])===String(r[0])&&String(a[2]).startsWith(GTL_EVIDENCIA));
 return rec?String(rec[2]).slice(GTL_EVIDENCIA.length):String(d.evidencia||'');
}
function adminConsentimiento_(r,audit){
 const d=adminJson_(r[7]);
 return !!(d.consent===GTL.consent||(d.consentimiento==='Acreditado'&&!!String(d.evidencia||'').trim())||audit.some(a=>String(a[1])===String(r[0])&&String(a[2]).startsWith(GTL_EVIDENCIA)&&String(a[2]).slice(GTL_EVIDENCIA.length).trim()));
}
function adminConsentimientoIns_(ss,ins){
 const req=rows_(ss.getSheetByName('Solicitudes')).find(r=>String(r[0])===String(ins[7])&&String(r[6])===String(ins[1]));
 return !!req&&adminConsentimiento_(req,rows_(ss.getSheetByName('Auditoria')));
}
function adminAcreditarConsentimiento(ref,evidencia){
 return adminBloqueo_(ss=>{
  const r=rows_(ss.getSheetByName('Solicitudes')).find(r=>String(r[0])===String(ref));
  if(!r)throw Error('Solicitud no encontrada');
  const ev=adminTexto_(evidencia,500,true);
  if(ev.length<12)throw Error('Indica una evidencia concreta: fecha y referencia del correo o documento.');
  const audit=ss.getSheetByName('Auditoria');
  if(adminConsentimiento_(r,rows_(audit)))throw Error('El consentimiento ya está acreditado.');
  append_(audit,[new Date(),String(ref),GTL_EVIDENCIA+ev]);
  return true;
 });
}

/* V1.5: comunicaciones deliberadas, con trazabilidad y protección contra repetición. */
function adminEnviarComunicacion_(ss,key,tipo,message){
 const comm=ss.getSheetByName('Comunicaciones');
 if(rows_(comm).some(r=>String(r[1])===String(key)&&r[2]===tipo&&['Enviado','En curso','Resultado incierto'].includes(r[3])))throw Error('Ya consta un intento de envío. Revisa Comunicaciones antes de repetir.');
 if(MailApp.getRemainingDailyQuota()<1)throw Error('Cuota de correo agotada.');
 const n=append_(comm,[new Date(),key,tipo,'En curso']);SpreadsheetApp.flush();
 try{MailApp.sendEmail(message);comm.getRange(n,4).setValue('Enviado');return true;}
 catch(e){comm.getRange(n,4).setValue('Resultado incierto');throw Error('No se pudo verificar el envío. Revisa el buzón antes de repetir.');}
}
function adminEnviarNoAdmision(id,alcance){
 return adminBloqueo_(ss=>{
  const people=rows_(ss.getSheetByName('Profesionales')),ins=rows_(ss.getSheetByName('Inscripciones')),req=rows_(ss.getSheetByName('Solicitudes')),comm=rows_(ss.getSheetByName('Comunicaciones'));
  const attempted=r=>['Enviado','En curso','Resultado incierto'].includes(r[3]);
  let p,ref,events=[],tipo;
  if(alcance==='perfil'){
   p=people.find(r=>r[0]===id);
   if(!p||p[11]!=='No admitido')throw Error('Primero registra la decisión de no admitir el perfil.');
   if(ins.some(r=>r[1]===id&&r[5]==='Confirmada'))throw Error('Hay plazas confirmadas; resuelve esas plazas antes de comunicar una no admisión general.');
   const rr=req.filter(r=>r[6]===id&&r[4]==='Procesada');
   if(!rr.length)throw Error('No consta una solicitud recibida.');
   ref=String(rr[rr.length-1][0]);tipo='No admisión de perfil';
  }else if(alcance==='encuentro'){
   const i=ins.find(r=>r[0]===id);
   if(!i||i[5]!=='No admitida')throw Error('Primero registra la no admisión de la plaza.');
   p=people.find(r=>r[0]===i[1]);
   if(!p||!req.some(r=>r[0]===i[7]&&r[6]===i[1]&&r[4]==='Procesada'))throw Error('No consta una solicitud vinculada.');
   if(p[11]==='No admitido'||comm.some(r=>r[1]===p[0]&&r[2]==='No admisión de perfil'&&attempted(r)))throw Error('Gestiona la respuesta general del perfil para evitar mensajes contradictorios.');
   const ev=eventoId_(i[2]);if(!ev)throw Error('Encuentro no identificado.');
   events=[ev];ref=String(i[7]);tipo='No admisión de plaza';
  }else throw Error('Alcance no válido.');
  const email=String(p[3]||'');if(!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email))throw Error('Correo no válido.');
  return adminEnviarComunicacion_(ss,id,tipo,correoParticipante_('rechazo',email,String(p[2]),ref,events,''));
 });
}
function adminEnviarAcuse(ref){
 return adminBloqueo_(ss=>{
  const sh=ss.getSheetByName('Solicitudes'),rr=rows_(sh),i=rr.findIndex(r=>r[0]===ref),r=rr[i];
  if(!r||r[4]!=='Procesada')throw Error('No consta una solicitud procesada.');
  if(['Enviado','En curso','Resultado incierto'].includes(String(r[5])))throw Error('Ya consta un intento de acuse.');
  const p=rows_(ss.getSheetByName('Profesionales')).find(x=>x[0]===r[6]);
  if(!p||['No admitido','Baja'].includes(p[11]))throw Error('No procede un acuse para este perfil.');
  if(!adminConsentimiento_(r,rows_(ss.getSheetByName('Auditoria'))))throw Error('Acredita primero el consentimiento de esta solicitud.');
  const d=adminJson_(r[7]),events=Array.isArray(d.encuentros)?d.encuentros:[],email=String(r[2]);
  if(email.toLowerCase()!==String(p[3]).toLowerCase())throw Error('Revisa el correo de la solicitud.');
  const message=correoParticipante_('acuse',email,String(p[2]),String(ref),events,String(d.modalidad||''));
  adminEnviarComunicacion_(ss,ref,'Acuse de recibo',message);sh.getRange(i+2,6).setValue('Enviado');return true;
 });
}

function adminVincularPropuesta(ref,orgId){
 return adminBloqueo_(ss=>{
  const sh=ss.getSheetByName('SolicitudesInstitucionales'),rr=rows_(sh),i=rr.findIndex(r=>r[0]===ref);
  if(i<0)throw Error('Propuesta no encontrada');
  const r=rr[i];if(r[11])return {id:String(r[11])};
  if(r[10]==='No continúa')throw Error('Reabre la conversación antes de vincular.');
  if(r[14]!==GTL_PRINCIPIOS)throw Error('Falta acreditar la aceptación de los principios.');
  if(r[8]!==GTL_INST_CONSENT)throw Error('No consta consentimiento institucional.');
  const org=ss.getSheetByName('Instituciones'),all=rows_(org);
  if(orgId){if(!all.some(x=>x[0]===orgId))throw Error('Institución no encontrada');}
  else{
   const key=String(r[2]).trim().toLowerCase(),same=all.filter(x=>String(x[1]).trim().toLowerCase()===key);
   if(same.length)throw Error('Ya existe una institución con ese nombre. Vincúlala expresamente.');
   orgId='ORG-'+Utilities.getUuid();append_(org,[orgId,r[2],r[3],r[5],'En conversación','']);
  }
  sh.getRange(i+2,11,1,2).setValues([['Vinculada',orgId]]);append_(ss.getSheetByName('Auditoria'),[new Date(),ref,'Propuesta vinculada a '+orgId]);return {id:orgId};
 });
}
function adminGuardarFichaColaboracion(p){
 return adminBloqueo_(ss=>{
  p=p||{};const f=(k,max,req)=>adminTexto_(p[k],max,req),id=f('id',60,false),orgId=f('orgId',60,true);
  if(!rows_(ss.getSheetByName('Instituciones')).some(r=>r[0]===orgId))throw Error('Selecciona una institución existente.');
  const contacto=f('contacto',120,true),cargo=f('cargo',120,false),email=f('email',160,true),formas=f('formas',100,true).split(',').map(x=>x.trim()).filter(Boolean),enc=f('encuentros',160,true).split(',').map(x=>x.trim()).filter(Boolean);
  if(!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)||formas.some(x=>!GTL_FORMAS.includes(x))||enc.some(x=>x!=='General'&&!Object.prototype.hasOwnProperty.call(GTL.events,x))||(enc.includes('General')&&enc.length>1))throw Error('Revisa correo, formas y encuentros.');
  const sede=f('sede',300,false),logo=f('logo',40,true),evLogo=f('evidenciaLogo',500,false),aportaI=f('aportaInstitucion',1500,false),aportaG=f('aportaIniciativa',1500,false),ci=f('conformidadInstitucion',160,false),fi=f('fechaInstitucion',10,false),cg=f('conformidadIniciativa',160,false),fg=f('fechaIniciativa',10,false),ev=f('evidenciaAcuerdo',500,false),estado=f('estado',30,true),proxima=f('proxima',400,false),fp=f('fechaProxima',10,false);
  const fechaValida=x=>!x||(/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x);
  if(![fi,fg,fp].every(fechaValida)||!['Pendiente','Autorizado','No autorizado','Retirado'].includes(logo)||!['Borrador','En revisión','Acordada','En ejecución','Finalizada','Cancelada'].includes(estado))throw Error('Revisa estados y fechas (AAAA-MM-DD).');
  if(logo==='Autorizado'&&!evLogo)throw Error('La publicación del nombre y logo exige evidencia de autorización escrita.');
  if(['Acordada','En ejecución','Finalizada'].includes(estado)&&(!aportaI||!aportaG||!ci||!fi||!cg||!fg||!ev||(formas.includes('Acoger un encuentro')&&(!sede||enc.includes('General')))))throw Error('Para acordar la ficha, completa aportaciones, conformidades, evidencia y, si acoge, encuentro y sede.');
  const sh=ss.getSheetByName('FichasColaboracion'),all=rows_(sh),i=all.findIndex(r=>r[0]===id),key=id||'COL-'+Utilities.getUuid();
  if(id&&(i<0||all[i][1]!==orgId))throw Error('Ficha no encontrada o institución modificada.');
  const evidenciaPrincipios=f('evidenciaPrincipios',500,false);
  if(['Acordada','En ejecución','Finalizada'].includes(estado)&&!evidenciaPrincipios)throw Error('Documenta la aceptación expresa de los principios antes de acordar.');
  const row=[key,orgId,contacto,cargo,email,[...new Set(formas)].join(', '),[...new Set(enc)].join(', '),sede,logo,evLogo,aportaI,aportaG,ci,fi,cg,fg,ev,estado,proxima,fp,new Date(),evidenciaPrincipios];
  const n=i<0?sh.getLastRow()+1:i+2;
  [7,14,16,20].forEach(c=>sh.getRange(n,c).setNumberFormat('@'));
  sh.getRange(n,1,1,row.length).setValues([row.map(cell_)]);append_(ss.getSheetByName('Auditoria'),[new Date(),key,'Ficha de colaboración · '+estado]);return {id:key};
 });
}

function adminSeguimientoPropuesta(ref,clase,p){
 return adminBloqueo_(ss=>{
  const col=clase==='colaborador';if(!col&&clase!=='institucion')throw Error('Clase inválida');
  const sh=ss.getSheetByName(col?'SolicitudesColaboradores':'SolicitudesInstitucionales'),rr=rows_(sh),i=rr.findIndex(r=>r[0]===ref);if(i<0)throw Error('Propuesta no encontrada');
  p=p||{};const estado=adminTexto_(p.estado,40,true),proxima=adminTexto_(p.proxima,400,false),fecha=adminTexto_(p.fechaProxima,10,false);
  const allowed=col?['Recibida','En conversación','Acordada','En ejecución','Finalizada','No continúa']:['Recibida','En conversación','Vinculada','No continúa'];
  if(!allowed.includes(estado)||(fecha&&(!/^\d{4}-\d{2}-\d{2}$/.test(fecha)||isNaN(Date.parse(fecha))||new Date(fecha).toISOString().slice(0,10)!==fecha)))throw Error('Estado o fecha inválidos');
  if(!col&&estado==='Vinculada'&&!rr[i][11])throw Error('Vincula primero a una institución.');
  if(col&&['Acordada','En ejecución'].includes(estado)&&(!proxima||rr[i][10]!==GTL_PRINCIPIOS))throw Error('Concreta la tarea acordada y verifica los principios.');
  if(!col&&rr[i][11]&&estado!=='Vinculada')throw Error('Gestiona el acuerdo desde la institución vinculada.');
  sh.getRange(i+2,col?13:11).setValue(estado);
  const start=col?14:16;sh.getRange(i+2,start+1).setNumberFormat('@');sh.getRange(i+2,start,1,2).setValues([[cell_(proxima),fecha]]);
  append_(ss.getSheetByName('Auditoria'),[new Date(),ref,'Seguimiento · '+estado]);return true;
 });
}
function adminVincularColaborador(ref,pid){
 return adminBloqueo_(ss=>{
  const sh=ss.getSheetByName('SolicitudesColaboradores'),rr=rows_(sh),i=rr.findIndex(r=>r[0]===ref);
  if(i<0)throw Error('Propuesta no encontrada');const person=rows_(ss.getSheetByName('Profesionales')).find(r=>r[0]===pid);
  if(!person||String(person[3]).toLowerCase()!==String(rr[i][3]).toLowerCase())throw Error('El correo no coincide con la ficha profesional.');
  sh.getRange(i+2,17).setValue(pid);append_(ss.getSheetByName('Auditoria'),[new Date(),ref,'Vinculación manual con profesional '+pid]);return true;
 });
}

function adminAcreditarPrincipiosInstitucion(ref,evidencia){
 return adminBloqueo_(ss=>{
  const sh=ss.getSheetByName('SolicitudesInstitucionales'),rr=rows_(sh),i=rr.findIndex(r=>r[0]===ref);if(i<0)throw Error('Propuesta no encontrada');
  const ev=adminTexto_(evidencia,500,true);if(ev.length<12)throw Error('Identifica el correo o documento que acredita la aceptación.');
  if(rr[i][14]===GTL_PRINCIPIOS)throw Error('Ya consta aceptación.');
  append_(ss.getSheetByName('Auditoria'),[new Date(),ref,'Principios institucionales acreditados · '+ev]);sh.getRange(i+2,15).setValue(GTL_PRINCIPIOS);return true;
 });
}

function adminProcesarRetorno(ref,pid,evidencia){
 return adminBloqueo_(ss=>{
  const sh=ss.getSheetByName('SolicitudesRecurrentes'),rr=rows_(sh),i=rr.findIndex(r=>r[0]===ref);if(i<0)throw Error('Solicitud no encontrada');
  const r=rr[i];if(r[7]==='Procesada')return true;if(r[7]!=='Recibida')throw Error('Solicitud cerrada');
  const ev=adminTexto_(evidencia,500,true);if(ev.length<12)throw Error('Identifica la evidencia de que el profesional solicitó las plazas.');
  const p=rows_(ss.getSheetByName('Profesionales')).find(x=>x[0]===pid);
  if(!p||p[11]!=='Validado'||String(p[3]).toLowerCase()!==String(r[2]).toLowerCase())throw Error('Solo se puede reutilizar un perfil validado con el mismo correo.');
  const events=String(r[3]).split(',').map(x=>x.trim());if(!events.length||events.some(x=>!Object.prototype.hasOwnProperty.call(GTL.events,x))||!GTL.modes.includes(r[4])||r[5]!==GTL.consent)throw Error('Revisa los datos originales.');
  const req=ss.getSheetByName('Solicitudes'),ins=ss.getSheetByName('Inscripciones'),audit=ss.getSheetByName('Auditoria'),existing=rows_(req).find(x=>x[0]===ref);
  if(existing&&existing[6]!==pid)throw Error('Referencia en conflicto');
  const payload=JSON.stringify({ref,nombre:p[2],email:r[2],cargo:p[4],perfil:p[9],modalidad:r[4],encuentros:events,consent:r[5],canal:'Solicitud recurrente',evidencia:ev});
  let n;if(!existing)n=append_(req,[ref,r[1],r[2],hash_(payload),'Recibida',String(r[10]||'No enviado'),pid,payload]);else n=rows_(req).findIndex(x=>x[0]===ref)+2;
  const old=rows_(ins);events.forEach(id=>{if(!old.some(x=>x[1]===pid&&x[2]===id))append_(ins,['INS-'+Utilities.getUuid(),pid,id,r[4],'','Pendiente',r[1],ref,'Pendiente']);});
  req.getRange(n,5).setValue('Procesada');sh.getRange(i+2,8,1,3).setValues([['Procesada',cell_(ev),pid]]);append_(audit,[new Date(),ref,'Solicitud recurrente verificada y vinculada']);return true;
 });
}
function adminCerrarRetorno(ref){
 return adminBloqueo_(ss=>{const sh=ss.getSheetByName('SolicitudesRecurrentes'),rr=rows_(sh),i=rr.findIndex(r=>r[0]===ref);if(i<0||rr[i][7]!=='Recibida')throw Error('Solicitud no pendiente');sh.getRange(i+2,8).setValue('No continúa');append_(ss.getSheetByName('Auditoria'),[new Date(),ref,'Solicitud recurrente cerrada']);return true;});
}
