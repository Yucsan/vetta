"use client";

import { useState } from "react";
import { Buscador } from "@/components/buscador";
import { Consulta } from "@/components/consulta";
import { FichaResultado } from "@/components/ficha-resultado";
import type { Ficha } from "@/lib/catalogo";

/** Pantalla "Comprobar": buscador por texto + escáner / código manual. */
export function Comprobar() {
  const [ficha, setFicha] = useState<Ficha | null>(null);

  if (ficha) {
    return (
      <FichaResultado
        ficha={ficha}
        onVolver={() => {
          setFicha(null);
          window.scrollTo(0, 0);
        }}
      />
    );
  }

  return (
    <Consulta
      encabezado={
        <Buscador
          onSeleccionar={(f) => {
            setFicha(f);
            window.scrollTo(0, 0);
          }}
        />
      }
    />
  );
}
