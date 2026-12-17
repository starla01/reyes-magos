import type { Customization } from "./validation";

/**
 * Mensajes de los Reyes Magos, escritos para este proyecto.
 * Las frases con edad, ciudad o mención solo aparecen si el papá dio ese dato.
 */
export type MessageInput = Pick<Customization, "childName" | "gender" | "childAge" | "city" | "mention" | "baseMessageId">;

export const MESSAGE_LABELS: Record<Customization["baseMessageId"], string> = {
  estrella: "La estrella que te cuida",
  camino: "Nuestro largo camino",
  regalos: "Los regalos con cariño",
};

function g(gender: MessageInput["gender"], nina: string, nino: string) {
  return gender === "nina" ? nina : nino;
}

/** Año de buen comportamiento: el anterior al Día de Reyes del evento. */
export function behaviorYear(eventDate: Date) {
  return eventDate.getUTCFullYear() - 1;
}

export function greeting(input: Pick<MessageInput, "childName" | "gender">) {
  return `${g(input.gender, "Querida", "Querido")} ${input.childName}:`;
}

export function buildMessage(input: MessageInput, eventDate: Date): string {
  const year = behaviorYear(eventDate);
  const buena = g(input.gender, "buena", "bueno");
  const edad = input.childAge ? ` Ya tienes ${input.childAge} años y se nota lo mucho que has crecido.` : "";
  const ciudad = input.city ? ` hasta ${input.city}` : " hasta tu casa";
  const mencion = input.mention ? ` Dale un abrazo muy fuerte a ${input.mention} de nuestra parte.` : "";

  switch (input.baseMessageId) {
    case "estrella":
      return (
        `Desde el Lejano Oriente hemos mirado cada noche la estrella que nos guía, y en ella vimos lo ${buena} que fuiste durante ${year}.${edad} ` +
        `Ayudaste en casa, compartiste con los demás y cuando algo salió mal lo volviste a intentar. Eso es lo que más nos alegra. ` +
        `Nuestros camellos ya conocen el camino${ciudad} y nuestros pajes están envolviendo tus regalos con mucho cuidado.${mencion} ` +
        `Recuerda dejar un poco de agua para los camellos y, sobre todo, seguir siendo como eres. ` +
        `Te queremos mucho y te llevamos en el corazón.`
      );
    case "camino":
      return (
        `Nuestro viaje es muy largo: cruzamos desiertos, montañas y ríos siguiendo la estrella de Belén, y en cada parada leemos las cartitas de los niños. ` +
        `Cuando llegó la tuya sonreímos los tres, porque supimos que este ${year} te portaste muy ${buena}.${edad} ` +
        `Esta noche viajaremos${ciudad} sin hacer ruido para no despertarte.${mencion} ` +
        `Te pedimos una sola cosa: que sigas aprendiendo, que cuides a quienes te quieren y que nunca dejes de soñar. ` +
        `Hasta el próximo año.`
      );
    case "regalos":
      return (
        `Hemos recibido tu cartita y la leímos con mucha atención junto a nuestros pajes. Nos contaron que este ${year} fuiste ${buena}, ` +
        `que pusiste empeño en la escuela y que tienes un corazón muy generoso.${edad} ` +
        `Por eso elegimos tus regalos con todo nuestro cariño y los llevaremos${ciudad} en la Noche de Reyes.${mencion} ` +
        `Los mejores regalos, sin embargo, no vienen en cajas: son los abrazos, las risas y el tiempo con tu familia. ` +
        `Cuídalos mucho. Un beso de parte de los tres.`
      );
  }
}

/** Carta de la cartita gratuita: mensaje general, sin datos del niño (SPECS 7.5 v2.5). */
export function genericLetter(eventDate: Date) {
  const year = behaviorYear(eventDate);
  return {
    greeting: "Querido niño, querida niña:",
    body:
      `Desde el Lejano Oriente seguimos la estrella de Belén y, en el camino, leemos con cariño cada cartita que nos llega. ` +
      `Sabemos que este ${year} pusiste tu mejor esfuerzo: ayudaste en casa, compartiste con los demás y aprendiste cosas nuevas. ` +
      `Nuestros camellos ya están listos y nuestros pajes envuelven los regalos con mucho cuidado. ` +
      `Esta Noche de Reyes pasaremos sin hacer ruido. Sigue siendo amable, curioso y valiente, y nunca dejes de soñar.`,
  };
}
