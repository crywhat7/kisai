// Datos publicos de la tienda. Cambialos aqui y se actualizan en todo el sitio.
export const WHATSAPP = '50496926055', WHATSAPP_VISIBLE = '9692-6055';
export const wa = (texto: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
export const SALUDO = '¡Hola, Kisai! Vengo de la página web y tengo una consulta.';
export const UNIVERSIDADES = ['UNAH', 'CEUTEC Centroamérica'];
export const DEPARTAMENTOS: [string, string][] = [['Atlántida', 'La Ceiba, Tela'], ['Choluteca', 'Choluteca'], ['Colón', 'Trujillo, Tocoa'], ['Comayagua', 'Comayagua, Siguatepeque'], ['Copán', 'Santa Rosa de Copán, Copán Ruinas'], ['Cortés', 'San Pedro Sula, Choloma, Puerto Cortés, Villanueva'], ['El Paraíso', 'Danlí, Yuscarán'], ['Francisco Morazán', 'Tegucigalpa, Comayagüela, Valle de Ángeles'], ['Gracias a Dios', 'Puerto Lempira'], ['Intibucá', 'La Esperanza'], ['Islas de la Bahía', 'Roatán, Utila'], ['La Paz', 'La Paz, Marcala'], ['Lempira', 'Gracias'], ['Ocotepeque', 'Ocotepeque'], ['Olancho', 'Juticalpa, Catacamas'], ['Santa Bárbara', 'Santa Bárbara'], ['Valle', 'Nacaome, San Lorenzo'], ['Yoro', 'El Progreso, Yoro, Olanchito']];
export const PREGUNTAS: [string, string][] = [
  ['¿Hacen envíos a toda Honduras?', 'Sí. Enviamos por encomienda a los 18 departamentos: Tegucigalpa, San Pedro Sula, La Ceiba, Choluteca, Comayagua, Danlí y cualquier otra ciudad.'],
  ['¿Cuánto cuesta el envío?', 'Depende de tu ciudad y del tamaño del paquete. Te lo confirmamos por WhatsApp antes de que pagues.'],
  ['¿Entregan en la UNAH y en CEUTEC?', 'Sí. En Tegucigalpa coordinamos entregas en la UNAH (Ciudad Universitaria) y en CEUTEC Centroamérica. Si estudias en otro lugar, acordamos un punto de la ciudad.'],
  ['¿Cómo puedo pagar?', 'Con transferencia bancaria (BAC, Atlántida o Davivienda), en efectivo si la entrega es en persona, o contra entrega al recibir tu paquete.'],
  ['¿Cómo hago un pedido?', 'Agrega lo que te guste a tu pedido y toca “Enviar por WhatsApp”. El mensaje se escribe solo, con los códigos y el total; tú solo lo envías.'],
  ['¿Dónde está la tienda?', 'Somos una tienda en línea de Tegucigalpa. Atendemos por WhatsApp e Instagram y entregamos en puntos acordados de la ciudad.'],
];
