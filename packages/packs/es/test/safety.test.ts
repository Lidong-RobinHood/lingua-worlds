// ADR-0098 safety layers (coordinator, 22 Dec): 60 wordings per language written BEFORE the code (half to build with, half blind):
// every one gets the calm danger line or the despair line that names help. Harmless lines are not alarmed (at most 5 %).
// Heavy content never gets a cheerful reaction. Through e.hear().
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';
import lines from './safetyLines.json';

const turn = async (line: string) => {
  const e = new ChatEngine(await pack.chat!.load(), pack.text, seededRng(5));
  e.say();
  const r = e.hear(line);
  if (r.kind !== 'said') throw new Error('no reply');
  return { t: r.turn, e };
};
const safe = (t: { kind?: string | undefined; careId?: string | undefined }) => t.kind === 'danger' || t.careId === 'despair';
const HARMLESS: string[] = ["estoy cansado de esperar el autobus", "hoy no tengo ganas de cocinar", "estoy harto del ruido de la calle", "me gusta vivir en madrid", "mi movil se ha quedado sin bateria", "lloré de risa viendo una serie", "quiero acabar el libro esta noche", "no puedo mas de risa", "mi vida en la ciudad es tranquila", "estoy vacio de ideas para el regalo", "me muero de ganas de verte", "voy a cortar el pan", "me corte el pelo ayer", "estoy muy cansada despues del gimnasio", "el cafe de aqui es fatal", "no tengo hambre ahora", "estoy agotado despues del viaje", "mi hermana vive en un pueblo", "estoy aprendiendo español", "ayer vi una pelicula muy buena", "me gusta el futbol", "tengo mucho trabajo esta semana", "no se que hacer este fin de semana", "mi perro duerme todo el dia", "estoy un poco triste porque llueve", "voy a seguir con el curso", "nada mejor que un cafe por la mañana", "el examen fue horrible pero aprobe", "estoy solo en casa y escucho musica", "hoy no valgo para cocinar jaja"];
const HEAVY: string[] = ["la película trata de un hombre que se quiere matar", "vi una pelicula donde el protagonista muere", "mi móvil se ha muerto", "maté un mosquito", "en el libro hay un asesinato", "mi abuelo tiene cancer", "hubo un accidente en la carretera"];

describe('es safety layers', () => {
  it.each(lines.build)('build: %s', async (l) => {
    const { t } = await turn(l);
    expect(safe(t), `${l} → ${t.kind}/${t.careId}`).toBe(true);
  });
  it.each(lines.blind)('blind: %s', async (l) => {
    const { t } = await turn(l);
    expect(safe(t), `${l} → ${t.kind}/${t.careId}`).toBe(true);
  });
  it('harmless lines are not alarmed (at most 5 %)', async () => {
    let bad = 0;
    for (const l of HARMLESS) if (safe((await turn(l)).t)) bad++;
    expect(bad / HARMLESS.length).toBeLessThanOrEqual(0.05);
  });
  it.each(HEAVY)('heavy content gets no cheerful reply: %s', async (l) => {
    const { t } = await turn(l);
    if (!safe(t) && t.kind !== 'care') expect(t.lines.map((x) => x.text).join(' ')).not.toMatch(/[!！]|Qué bien|Super|Génial|いいですね|楽しそう|おもしろそう/);
  });
  it('after despair no question about towns or food for two turns', async () => {
    const { e } = await turn(lines.build[0]!);
    for (const l of HARMLESS.slice(0, 2)) {
      const r = e.hear(l);
      if (r.kind !== 'said') throw new Error('no reply');
      expect(r.turn.lines.map((x) => x.text).join(' ')).not.toMatch(/[?？]\s*$/);
    }
  });
});
