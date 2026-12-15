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
  const solicit=requests.map(r=>{const d=adminJson_(r[7]);return {ref:String(r[0]),fecha:adminFecha_(r[1]),email:String(r[2]),proceso:String(r[4]),acuse:String(r[5]),pid:String(r[6]),origen:d.canal||'Web',consentimiento:d.consent===GTL.consent||d.consentimiento==='Acreditado',evidencia:String(d.evidencia||''),encuentros:Array.isArray(d.encuentros)?d.encuentros:[],nombre:String(d.nombre||''),cargo:String(d.cargo||''),perfil:String(d.perfil||''),modalidad:String(d.modalidad||'')};});
  const prof=people.map(r=>({id:String(r[0]),fecha:adminFecha_(r[1]),nombre:String(r[2]),email:String(r[3]),cargo:String(r[4]),org:String(r[5]),area:String(r[6]),origen:String(r[7]),vinculo:String(r[8]),perfil:String(r[9]),residencia:String(r[10]),estado:String(r[11]),consentimiento:solicit.some(s=>s.pid===String(r[0])&&s.consentimiento)}));
  const ins=registrations.map(r=>({id:String(r[0]),pid:String(r[1]),evento:String(r[2]),modalidad:String(r[3]),aporte:String(r[4]),estado:String(r[5]),fecha:adminFecha_(r[6]),ref:String(r[7]),asistencia:String(r[8])}));
  return {prof,ins,solicit,comm:comm.slice(-100).reverse().map(r=>({fecha:adminFecha_(r[0]),ref:String(r[1]),tipo:String(r[2]),estado:String(r[3])})),eventos:GTL.events,areas:GTL.areas,modes:GTL.modes,origins:GTL.origins,links:GTL.links.filter(v=>!v.includes('transición laboral')),config:{admin:PropertiesService.getScriptProperties().getProperty('ADMIN_EMAIL')||'',ack:PropertiesService.getScriptProperties().getProperty('SEND_ACK')==='true',cuota:MailApp.getRemainingDailyQuota()},url:ss.getUrl()};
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
    const ref=f('ref',40,false)||'MAN-'+Utilities.getUuid();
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
     const cons=rows_(ss.getSheetByName('Solicitudes')).some(r=>{const d=adminJson_(r[7]);return r[6]===rr[i][1]&&(d.consent===GTL.consent||d.consentimiento==='Acreditado');});
     if(!p||p[11]!=='Validado'||!cons)throw Error('Antes de confirmar, valida el perfil y acredita el tratamiento de datos.');
     if(!GTL.modes.includes(String(rr[i][3])))throw Error('Completa la modalidad en Sheets antes de confirmar.');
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
   const consent=rows_(ss.getSheetByName('Solicitudes')).some(r=>{const d=adminJson_(r[7]);return r[6]===p[0]&&(d.consent===GTL.consent||d.consentimiento==='Acreditado');});
   if(!consent)throw Error('Falta acreditar el tratamiento de datos.');
   const comm=ss.getSheetByName('Comunicaciones'),tipo='Confirmación de plaza · '+ins[2];
   if(rows_(comm).some(r=>r[1]===id&&r[2]===tipo&&['Enviado','En curso','Resultado incierto'].includes(r[3])))throw Error('Ya existe un intento de envío. Revisa Comunicaciones antes de repetir.');
   if(MailApp.getRemainingDailyQuota()<1)throw Error('Cuota de correo agotada.');
   const n=append_(comm,[new Date(),id,tipo,'En curso']);SpreadsheetApp.flush();
   try{
     MailApp.sendEmail({to:String(p[3]),subject:'502 Tech 34 · Participación confirmada',body:'Hola, '+String(p[2]).split(' ')[0]+':\n\nTu participación en el encuentro del '+GTL.events[ins[2]]+' está confirmada. Modalidad indicada: '+ins[3]+'.\nTe comunicaremos los detalles de sede o conexión por correo.\n\nReferencia: '+ins[7]+'\nGuatemala Tech Leaders España\n'+GTL.site,name:'502 Tech 34',replyTo:GTL.owner});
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
