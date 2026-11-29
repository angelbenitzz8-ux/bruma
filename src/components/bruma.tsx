"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { ArrowUpRightIcon, CheckIcon, CopyIcon, HandGrabbingIcon, PauseIcon, PlayIcon, ShoppingBagIcon } from "@phosphor-icons/react";
import { DULCES, ESTILOS, PRODUCTOS, type Estilo } from "@/lib/datos";

/* ─────────────────────────────────────────────────────────────
   Movimiento reducido, escuchado en vivo (si la persona lo activa con la página abierta, se respeta al instante).
   ───────────────────────────────────────────────────────────── */
const CONSULTA_REDUCIR = "(prefers-reduced-motion: reduce)";
function useReducir() {
  return useSyncExternalStore(
    (avisar) => {
      const m = window.matchMedia(CONSULTA_REDUCIR);
      m.addEventListener("change", avisar);
      return () => m.removeEventListener("change", avisar);
    },
    () => window.matchMedia(CONSULTA_REDUCIR).matches,
    () => false,
  );
}

/* ─────────────────────────────────────────────────────────────
   Estilo activo: cambia solo (cada 6 s) y también a mano, con botón para pausar. El cambio usa una View
   Transition: la versión nueva se revela detrás de una línea diagonal verde. Sin soporte o con movimiento
   reducido, cambia de golpe y el ciclo automático se apaga.
   ───────────────────────────────────────────────────────────── */
// Medido en el reel (16.6–17.5 s): la mesa gira sola cada ~3 s y el estilo cambia junto con un giro (1.2 s).
const CICLO_MS = 3200;
const PAUSA_TRAS_ELEGIR_MS = 20000;

function useEstilo(reducir: boolean) {
  const [estilo, setEstilo] = useState<Estilo>("original");
  const [recien, setRecien] = useState(false); // insignia verde visible un momento tras cada cambio
  const [barriendo, setBarriendo] = useState(false);
  const [angulo, setAngulo] = useState(0);
  const [pausado, setPausado] = useState(false);
  const temporizador = useRef(0);
  const pausaHasta = useRef(0);
  const enCurso = useRef(false);
  const retenido = useRef(false); // puntero o foco sobre el selector

  const cambiar = useCallback((nuevo: Estilo) => {
    if (enCurso.current) return;
    const aplicar = (barrido: boolean) => {
      document.documentElement.dataset.estilo = nuevo;
      setEstilo(nuevo);
      setBarriendo(barrido);
      setRecien(true);
      window.clearTimeout(temporizador.current);
      temporizador.current = window.setTimeout(() => setRecien(false), 1800);
    };
    if (window.matchMedia(CONSULTA_REDUCIR).matches || !("startViewTransition" in document)) {
      aplicar(false);
      return;
    }
    // La línea va inclinada igual que el borde del recorte: 24 % del ancho por cada alto de pantalla.
    setAngulo((Math.atan((0.24 * window.innerWidth) / window.innerHeight) * 180) / Math.PI);
    enCurso.current = true;
    const t = document.startViewTransition(() => flushSync(() => aplicar(true)));
    t.finished.finally(() => {
      enCurso.current = false;
      setBarriendo(false);
    });
  }, []);

  const elegir = useCallback(
    (nuevo: Estilo) => {
      pausaHasta.current = Date.now() + PAUSA_TRAS_ELEGIR_MS;
      if (nuevo !== estilo) cambiar(nuevo);
    },
    [cambiar, estilo],
  );

  const siguiente = useCallback(() => {
    const i = ESTILOS.findIndex((e) => e.id === document.documentElement.dataset.estilo);
    cambiar(ESTILOS[(i + 1) % ESTILOS.length].id);
  }, [cambiar]);
  const detenerUnRato = useCallback(() => {
    pausaHasta.current = Date.now() + PAUSA_TRAS_ELEGIR_MS;
  }, []);
  const puedeAvanzar = useCallback(
    () => !document.hidden && !retenido.current && Date.now() >= pausaHasta.current,
    [],
  );

  return {
    estilo,
    elegir,
    barriendo,
    angulo,
    recien,
    pausado: pausado || reducir,
    pausaManual: pausado,
    setPausado,
    retenido,
    siguiente,
    detenerUnRato,
    puedeAvanzar,
  };
}

/* ─────────────────────────────────────────────────────────────
   Página
   ───────────────────────────────────────────────────────────── */
export function Bruma() {
  const reducir = useReducir();
  const e = useEstilo(reducir);
  const [carrito, setCarrito] = useState(0);
  const sumar = () => setCarrito((n) => n + 1);

  // Un solo reloj para todo, como en el reel: cada 3.2 s la mesa gira al siguiente café y, cada dos giros, el
  // estilo cambia en el mismo momento (la línea verde pasa mientras la mesa gira).
  const [paso, setPaso] = useState(0);
  const [animar, setAnimar] = useState(false);
  const ir = useCallback((nuevo: number | ((p: number) => number)) => {
    setAnimar(true);
    setPaso(nuevo);
  }, []);
  const tic = useRef(0);
  const { siguiente, puedeAvanzar } = e;
  useEffect(() => {
    if (reducir || e.pausaManual) return;
    const id = window.setInterval(() => {
      if (!puedeAvanzar()) return;
      tic.current += 1;
      ir((p) => p + 1);
      if (tic.current % 2 === 0) siguiente();
    }, CICLO_MS);
    return () => window.clearInterval(id);
  }, [reducir, e.pausaManual, ir, siguiente, puedeAvanzar]);
  const info = ESTILOS.find((x) => x.id === e.estilo)!;

  return (
    <>
      <Barra insignia={info.insignia} esOriginal={e.estilo === "original"} recien={e.recien} carrito={carrito} />
      <main>
        <Hero tokens={info.tokens} alPedir={sumar} reducir={reducir} paso={paso} ir={ir} animar={animar} alTocar={e.detenerUnRato} />
        <Tostamos reducir={reducir} />
        <Dulce alPedir={sumar} />
        <Visitanos />
      </main>
      <Selector
        estilo={e.estilo}
        elegir={e.elegir}
        pausado={e.pausado}
        puedePausar={!reducir}
        alternarPausa={() => e.setPausado((p) => !p)}
        retenido={e.retenido}
      />
      {e.barriendo && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-[-25vh] z-[60] -ml-[1.5px] h-[150vh] w-[3px] bg-verde shadow-[0_0_18px_4px_rgb(34_197_94/0.55)]"
          style={{ viewTransitionName: "linea-verde", rotate: `${e.angulo}deg` }}
        />
      )}
    </>
  );
}

/* ── Barra ─────────────────────────────────────────────────── */
function Barra({ insignia, esOriginal, recien, carrito }: { insignia: string; esOriginal: boolean; recien: boolean; carrito: number }) {
  // Como en el reel: en Original va la insignia «BRUMA · ORIGINAL»; en los demás, el logo. La insignia verde
  // «DESIGN.md · …» aparece solo un momento, mientras pasa la línea del cambio.
  const verde = !esOriginal && recien;
  const enlace = "hidden min-h-11 items-center etiqueta text-xs transition-colors duration-150 ease-salida hover:text-acento md:inline-flex";
  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <nav aria-label="Principal" className="flex items-center justify-between gap-6 px-[clamp(1.25rem,3vw,3rem)] py-5">
        <a href="#inicio" className="flex min-h-11 items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-acento">
          {esOriginal || verde ? (
            <span
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold tracking-[0.08em] ${
                verde ? "bg-verde text-[#04210f]" : "border border-linea text-tinta"
              }`}
            >
              {insignia}
            </span>
          ) : (
            <span className="flex items-baseline gap-2">
              <span className="titulo text-2xl leading-none">bruma</span>
              <span className="text-[11px] text-suave">café · palermo soho</span>
            </span>
          )}
          <span className="sr-only">bruma, inicio</span>
        </a>
        <div className="flex items-center gap-[clamp(0.75rem,2vw,2rem)] text-sm">
          <a href="#barra" className={enlace}>La barra</a>
          <a href="#dulce" className={enlace}>Para acompañar</a>
          <a href="#visitanos" className={enlace}>Visitanos</a>
          <span className="hidden items-center gap-2 rounded-chip border border-linea px-3 py-1.5 text-xs text-suave lg:inline-flex">
            <span className="size-1.5 rounded-full bg-acento" aria-hidden="true" />
            Cerrado · abre 7:30
          </span>
          <span
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-boton bg-tinta px-3 text-xs font-semibold text-fondo"
            aria-live="polite"
          >
            <ShoppingBagIcon weight="bold" className="size-4" aria-hidden="true" />
            {carrito}
            <span className="sr-only"> productos en el pedido</span>
          </span>
        </div>
      </nav>
    </header>
  );
}

/* ── Hero: la mesa redonda que gira ────────────────────────── */
const PASO = 90; // cada producto está a 90° del siguiente
const ANG_VISIBLE = -92; // donde queda el producto activo: arriba, cerca del canto (medido en el reel)

function Hero({
  tokens,
  alPedir,
  reducir,
  paso,
  ir: irA,
  animar,
  alTocar,
}: {
  tokens: string;
  alPedir: () => void;
  reducir: boolean;
  paso: number; // puede crecer sin límite; el producto es paso mod 4
  ir: (n: number) => void;
  animar: boolean; // en la carga el título sale quieto (LCP); anima al cambiar
  alTocar: () => void; // la persona tomó el control: el reloj se detiene un rato
}) {
  const [arrastre, setArrastre] = useState(0); // grados extra mientras se arrastra
  const [arrastrando, setArrastrando] = useState(false);
  const [yaArrastro, setYaArrastro] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const inicio = useRef<{ x: number; hist: { x: number; t: number }[] } | null>(null);

  const n = PRODUCTOS.length;
  const actual = ((paso % n) + n) % n;
  const p = PRODUCTOS[actual];
  const giro = paso * PASO + arrastre;
  const transicion = arrastrando || reducir ? "none" : "rotate 800ms var(--ease-cambio)";

  const ir = (nuevo: number) => {
    alTocar();
    irA(nuevo);
  };

  const alBajar = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as Element).closest("button, a")) return;
    alTocar();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    inicio.current = { x: e.clientX, hist: [{ x: e.clientX, t: performance.now() }] };
    setArrastrando(true);
  };
  const alMover = (e: React.PointerEvent) => {
    if (!inicio.current) return;
    const h = inicio.current.hist;
    h.push({ x: e.clientX, t: performance.now() });
    if (h.length > 6) h.shift();
    setArrastre((e.clientX - inicio.current.x) * 0.22);
  };
  const terminar = (confirmar: boolean) => {
    if (!inicio.current) return;
    const h = inicio.current.hist;
    const a = h[0];
    const b = h[h.length - 1];
    const vel = b.t > a.t ? ((b.x - a.x) / (b.t - a.t)) * 1000 * 0.22 : 0; // grados por segundo
    // Proyección de impulso (Apple, Designing Fluid Interfaces): se aterriza donde el gesto iba.
    const proyectado = arrastre + ((vel / 1000) * 0.99) / (1 - 0.99);
    const saltos = confirmar ? Math.max(-1, Math.min(1, Math.round(proyectado / PASO))) : 0;
    inicio.current = null;
    setArrastrando(false);
    setArrastre(0);
    if (saltos !== 0) {
      setYaArrastro(true);
      ir(paso + saltos);
    }
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(tokens);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1600);
    } catch {
      /* sin portapapeles: no pasa nada */
    }
  };

  return (
    <section
      id="inicio"
      aria-label="Cafés de la barra"
      className="relative h-svh min-h-[640px] overflow-hidden"
      style={{ backgroundImage: "var(--cabecera)", backgroundColor: "var(--fondo)" }}
    >
      {/* La mesa: un círculo enorme que asoma desde abajo; se arrastra para girarla */}
      <div
        className={`absolute touch-pan-y select-none ${arrastrando ? "cursor-grabbing" : "cursor-grab"}`}
        style={{ width: "var(--d)", height: "var(--d)", left: "calc(var(--cx) - var(--d) / 2)", top: "calc(var(--cy) - var(--d) / 2)" }}
        onPointerDown={alBajar}
        onPointerMove={alMover}
        onPointerUp={() => terminar(true)}
        onPointerCancel={() => terminar(false)}
      >
        <div className="mesa relative size-full" style={{ rotate: `${giro}deg`, transition: transicion }}>
          <TextoEnArco />
          {PRODUCTOS.map((prod, i) => {
            const ang = ((ANG_VISIBLE - i * PASO) * Math.PI) / 180;
            const r = 0.37;
            return (
              <div
                key={prod.titulo.join(" ")}
                className="absolute z-[1]"
                style={{
                  width: "var(--prod)",
                  left: `calc(${50 + Math.cos(ang) * r * 100}% - var(--prod) / 2)`,
                  top: `calc(${50 + Math.sin(ang) * r * 100}% - var(--prod) / 2)`,
                  rotate: `${-giro}deg`,
                  transition: transicion,
                }}
              >
                <Image
                  src={prod.img}
                  alt={i === actual ? prod.alt : ""}
                  width={1000}
                  height={1000}
                  sizes="(orientation: portrait) 45vw, 30vw"
                  preload={i === 0}
                  draggable={false}
                  className="h-auto w-full drop-shadow-[0_18px_22px_rgb(0_0_0/0.45)]"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Velo a la izquierda (o arriba en vertical) para que el texto se lea sobre la mesa, como en el reel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] portrait:hidden"
        style={{ background: "linear-gradient(90deg, var(--fondo) 0%, color-mix(in oklab, var(--fondo) 82%, transparent) 26%, color-mix(in oklab, var(--fondo) 35%, transparent) 42%, transparent 56%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] landscape:hidden"
        style={{ background: "linear-gradient(180deg, var(--fondo) 0%, var(--fondo) 38%, color-mix(in oklab, var(--fondo) 60%, transparent) 52%, transparent 64%)" }}
      />

      {/* Chips sobre la taza activa */}
      <button
        type="button"
        onClick={alPedir}
        className="absolute z-10 inline-flex min-h-11 min-w-11 items-center gap-1 rounded-boton bg-[rgb(15_15_15/0.82)] px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-sm transition-[transform,background-color] duration-150 ease-salida hover:bg-black active:scale-95 motion-reduce:active:scale-100"
        style={{ left: "var(--chip-x)", top: "var(--chip-y)" }}
      >
        Pedir <ArrowUpRightIcon weight="bold" className="size-3" aria-hidden="true" />
        <span className="sr-only"> {p.titulo.join(" ")}</span>
      </button>
      {!yaArrastro && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute z-10 hidden items-center gap-1.5 rounded-boton bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-black shadow-lg sm:inline-flex"
          style={{ left: "calc(var(--chip-x) + 9rem)", top: "calc(var(--chip-y) + 3.5rem)" }}
        >
          <HandGrabbingIcon weight="bold" className="size-3.5" /> Arrastrá
        </span>
      )}

      {/* Elegir café: puntos verticales a la derecha */}
      <div
        role="group"
        aria-label="Elegir café"
        className="absolute right-[clamp(1rem,2.5vw,2.5rem)] top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1 portrait:top-[58%]"
      >
        {PRODUCTOS.map((prod, i) => (
          <button
            key={prod.titulo.join(" ")}
            type="button"
            onClick={() => ir(paso + ((i - actual + n) % n))}
            aria-label={`${prod.titulo.join(" ")}, ${i + 1} de ${n}`}
            aria-current={i === actual}
            className="grid size-11 place-items-center"
          >
            <span
              className={`block size-2.5 rounded-full transition-[scale,background-color] duration-300 ease-salida ${
                i === actual ? "scale-100 bg-acento" : "scale-[0.6] bg-white/70"
              }`}
            />
          </button>
        ))}
      </div>

      {/* Texto del producto */}
      <div className="relative z-10 flex h-full max-w-[min(30rem,90vw)] flex-col justify-center px-[clamp(1.25rem,3vw,3rem)] pt-16 portrait:justify-start portrait:pt-24">
        <p className="flex items-center gap-3 font-mono text-[11px] text-suave">
          <span>{String(actual + 1).padStart(2, "0")}</span>
          <span className="h-px w-14 bg-current opacity-40" aria-hidden="true" />
          <span>{String(n).padStart(2, "0")}</span>
        </p>
        <h1 key={`t-${paso}`} className="titulo mt-5 text-[clamp(2.75rem,1.4rem+3.6vw,4.75rem)] leading-[0.98]">
          <span className="sr-only">{p.titulo.join(" ")}</span>
          <span aria-hidden="true">
            <Letras texto={p.titulo[0]} animar={animar} />{" "}
            <span className="segunda">
              <Letras texto={p.titulo[1]} desde={p.titulo[0].length} animar={animar} />
            </span>
          </span>
        </h1>
        <div key={`d-${paso}`} className={animar ? "aparece" : ""} style={{ animationDelay: "180ms" }}>
          <p className="etiqueta mt-6 flex items-center gap-2 text-[11px] text-suave">
            <span className="size-1.5 rounded-full bg-acento" aria-hidden="true" />
            {p.origen}
          </p>
          <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-tinta/90">{p.texto}</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Notas">
            {p.etiquetas.map((t) => (
              <li key={t} className="etiqueta rounded-chip border border-linea px-2.5 py-1 text-[10px] text-suave">
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex items-center gap-5">
            <p className="titulo text-2xl tabular-nums">{p.precio}</p>
            <button
              type="button"
              onClick={alPedir}
              className="etiqueta inline-flex min-h-11 items-center gap-1.5 rounded-boton bg-acento px-5 text-xs font-semibold text-sobre-acento transition-[transform,filter] duration-150 ease-salida hover:brightness-110 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-acento motion-reduce:active:scale-100"
            >
              Pedir <ArrowUpRightIcon weight="bold" className="size-3.5" aria-hidden="true" />
              <span className="sr-only"> {p.titulo.join(" ")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Chip de tokens del DESIGN.md activo */}
      <div className="absolute bottom-7 left-[clamp(1.25rem,3vw,3rem)] z-10 hidden items-center gap-1 rounded-lg border border-white/10 bg-[rgb(12_12_12/0.88)] py-0.5 pl-3 pr-0.5 font-mono text-xs text-white backdrop-blur-sm sm:flex">
        <span className="size-1.5 rounded-full bg-verde" aria-hidden="true" />
        <span className="ml-1">{tokens}</span>
        <button
          type="button"
          onClick={copiar}
          className="grid size-11 place-items-center rounded-md text-verde transition-colors duration-150 ease-salida hover:bg-white/10"
          aria-label={copiado ? "Copiado" : "Copiar tokens del estilo"}
        >
          {copiado ? <CheckIcon weight="bold" className="size-4" /> : <CopyIcon className="size-4" />}
        </button>
      </div>
      <p className="absolute bottom-1.5 left-[clamp(1.25rem,3vw,3rem)] z-10 rounded bg-[rgb(12_12_12/0.7)] px-1.5 text-[10px] text-white/85">
        Fotos · imagen ilustrativa creada con IA
      </p>

      <span className="sr-only" aria-live="polite">
        {animar ? `${p.titulo.join(" ")}, ${p.precio}` : ""}
      </span>
    </section>
  );
}

function Letras({ texto, desde = 0, animar }: { texto: string; desde?: number; animar: boolean }) {
  // Cada palabra es un bloque que no se parte; dentro, cada letra sube con su propio retraso.
  let n = desde;
  return (
    <>
      {texto.split(" ").map((palabra, w) => (
        <span key={w}>
          {w > 0 && " "}
          <span className="-mr-[0.18em] inline-block overflow-hidden whitespace-nowrap pb-[0.16em] pr-[0.18em] align-bottom">
            {[...palabra].map((c, i) => (
              <span key={i} className={animar ? "letra" : "inline-block"} style={animar ? { animationDelay: `${n++ * 22}ms` } : undefined}>
                {c}
              </span>
            ))}
          </span>
        </span>
      ))}
    </>
  );
}

function TextoEnArco() {
  const texto = "BUENOS AIRES · BRUMA · CAFÉ DE ESPECIALIDAD · PALERMO SOHO · ";
  return (
    <svg viewBox="0 0 1000 1000" className="pointer-events-none absolute inset-0 z-[1] size-full" aria-hidden="true">
      <defs>
        <path id="arco" d="M500,500 m-488,0 a488,488 0 1,1 976,0 a488,488 0 1,1 -976,0" />
      </defs>
      <text className="fill-[rgb(255_244_228/0.55)]" style={{ fontFamily: "var(--font-serif)", fontSize: 8.4, letterSpacing: 4.6 }}>
        <textPath href="#arco">{texto.repeat(5)}</textPath>
      </text>
    </svg>
  );
}

/* ── Tostamos los martes: las palabras se oscurecen con el scroll ── */
function Tostamos({ reducir }: { reducir: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [avance, setAvance] = useState(0);
  const palabras = "Tostamos los martes. Servimos todos los días.".split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el || reducir) return;
    let raf = 0;
    const medir = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      setAvance(Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.55))));
    };
    const alScroll = () => {
      if (!raf) raf = requestAnimationFrame(medir);
    };
    raf = requestAnimationFrame(medir);
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", alScroll);
      cancelAnimationFrame(raf);
    };
  }, [reducir]);

  const visible = reducir ? 1 : avance;
  return (
    <section id="barra" className="border-t border-linea bg-fondo px-[clamp(1.25rem,3vw,3rem)] py-[clamp(4rem,10vw,9rem)]">
      <div className="mx-auto grid max-w-6xl items-center gap-[clamp(2rem,6vw,6rem)] md:grid-cols-[0.9fr_1.1fr]">
        <Image
          src="/img/local.webp"
          alt="La barra de bruma: mesada de mármol, máquina de espresso y puertas de madera abiertas a la calle"
          width={1600}
          height={1194}
          sizes="(min-width: 768px) 45vw, 100vw"
          className="aspect-[4/3] h-auto w-full rounded-foto object-cover"
        />
        <div ref={ref}>
          <p className="etiqueta text-[11px] text-suave">La barra</p>
          <h2 className="titulo mt-4 text-[clamp(2.25rem,1.4rem+3.2vw,4.25rem)] leading-[1.02]">
            {palabras.map((w, i) => (
              <span
                key={i}
                className="transition-opacity duration-300 ease-salida"
                style={{ opacity: visible >= (i + 1) / palabras.length - 0.04 ? 1 : 0.22 }}
              >
                {w}{" "}
              </span>
            ))}
          </h2>
          <p className="mt-6 max-w-[48ch] text-[15px] leading-relaxed text-suave">
            Una barra de mármol, baldosas de los años veinte y una máquina que no para desde las siete y media.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── Lo dulce: la fila se oscurece y la foto sigue al cursor ── */
function Dulce({ alPedir }: { alPedir: () => void }) {
  const [activa, setActiva] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const caja = useRef<HTMLDivElement>(null);

  const mover = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !caja.current) return;
    const r = caja.current.getBoundingClientRect();
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  // Con teclado, la foto se ubica a la derecha de la fila enfocada.
  const alEnfocar = (i: number, el: HTMLElement) => {
    if (!caja.current) return;
    const r = caja.current.getBoundingClientRect();
    const f = el.getBoundingClientRect();
    setPos({ x: f.right - r.left - 140, y: f.top - r.top + f.height / 2 });
    setActiva(i);
  };

  return (
    <section id="dulce" className="border-t border-linea bg-fondo px-[clamp(1.25rem,3vw,3rem)] py-[clamp(4rem,10vw,9rem)]">
      <div className="mx-auto grid max-w-6xl gap-[clamp(2rem,6vw,6rem)] md:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="etiqueta text-[11px] text-suave">Para acompañar</p>
          <h2 className="titulo mt-4 text-[clamp(2.25rem,1.4rem+3.2vw,4.25rem)] leading-[1.02]">
            Lo dulce, <span className="segunda">recién</span> horneado.
          </h2>
          <p className="mt-6 max-w-[38ch] text-[15px] leading-relaxed text-suave">
            Horneamos dos veces por día. Si llegás después de las cinco, preguntá: a veces queda algo, a veces no.
          </p>
        </div>
        <div ref={caja} className="relative" onPointerMove={mover} onPointerLeave={() => setActiva(null)}>
          <ol>
            {DULCES.map((d, i) => (
              <li key={d.nombre} className="border-b border-linea first:border-t">
                <button
                  type="button"
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    mover(e);
                    setActiva(i);
                  }}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(":focus-visible")) alEnfocar(i, e.currentTarget);
                  }}
                  onBlur={() => setActiva(null)}
                  onClick={alPedir}
                  className={`grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-4 rounded-foto px-4 py-5 text-left transition-colors duration-200 ease-salida ${
                    activa === i ? "bg-tinta text-fondo" : ""
                  }`}
                >
                  <span className="font-mono text-xs opacity-60">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="titulo block text-xl">{d.nombre}</span>
                    <span className="etiqueta mt-1 block text-[10px] opacity-60">{d.detalle}</span>
                  </span>
                  <span className="font-mono text-sm tabular-nums">{d.precio}</span>
                  <span className="sr-only">, agregar al pedido</span>
                </button>
              </li>
            ))}
          </ol>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden pointer-fine:block">
            {DULCES.map((d, i) => (
              <Image
                key={d.img}
                src={d.img}
                alt=""
                width={640}
                height={640}
                sizes="176px"
                className="absolute left-0 top-0 z-10 h-auto w-44 drop-shadow-[0_24px_30px_rgb(0_0_0/0.35)] transition-[opacity,scale] duration-200 ease-salida motion-reduce:transition-opacity"
                style={{
                  translate: `${pos.x - 88}px ${pos.y - 88}px`,
                  opacity: activa === i ? 1 : 0,
                  scale: activa === i ? "1" : "0.85",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Visitanos ─────────────────────────────────────────────── */
function Visitanos() {
  return (
    <footer id="visitanos" className="border-t border-linea bg-fondo px-[clamp(1.25rem,3vw,3rem)] pb-32 pt-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <h2 className="titulo text-4xl">Visitanos</h2>
        <p className="etiqueta text-[11px] text-suave">bruma · café de especialidad · Palermo Soho, Buenos Aires · abre 7:30</p>
        <p className="max-w-[44ch] text-sm text-suave">
          bruma es un concepto de demostración: la misma web con cuatro DESIGN.md. Imágenes creadas con IA.
        </p>
      </div>
    </footer>
  );
}

/* ── Selector de estilo ────────────────────────────────────── */
function Selector({
  estilo,
  elegir,
  pausado,
  puedePausar,
  alternarPausa,
  retenido,
}: {
  estilo: Estilo;
  elegir: (e: Estilo) => void;
  pausado: boolean;
  puedePausar: boolean;
  alternarPausa: () => void;
  retenido: React.RefObject<boolean>;
}) {
  const retener = (v: boolean) => () => {
    retenido.current = v;
  };
  return (
    <div
      className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0"
      onPointerEnter={retener(true)}
      onPointerLeave={retener(false)}
      onFocus={(e) => {
        // Solo el foco de teclado retiene el ciclo; tras un clic con el mouse no se queda pegado.
        if ((e.target as HTMLElement).matches(":focus-visible")) retener(true)();
      }}
      onBlur={retener(false)}
    >
      <div
        role="group"
        aria-label="Estilo de la web (DESIGN.md)"
        className="flex items-center gap-1 rounded-xl border border-white/10 bg-[rgb(10_10_10/0.9)] p-1 font-mono text-xs text-white shadow-2xl backdrop-blur-md"
      >
        <span className="hidden px-2 text-white/60 md:inline">DESIGN.md</span>
        {ESTILOS.map((e) => (
          <button
            key={e.id}
            type="button"
            aria-pressed={estilo === e.id}
            onClick={() => elegir(e.id)}
            className={`min-h-11 rounded-lg px-3 transition-colors duration-150 ease-salida ${
              estilo === e.id ? "bg-verde font-semibold text-[#04210f]" : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            {e.nombre}
          </button>
        ))}
        {puedePausar && (
          <button
            type="button"
            onClick={alternarPausa}
            aria-label={pausado ? "Reanudar cambio automático de estilo" : "Pausar cambio automático de estilo"}
            className="grid size-11 place-items-center rounded-lg text-white/80 transition-colors duration-150 ease-salida hover:bg-white/10 hover:text-white"
          >
            {pausado ? <PlayIcon weight="fill" className="size-4" /> : <PauseIcon weight="fill" className="size-4" />}
          </button>
        )}
      </div>
    </div>
  );
}
