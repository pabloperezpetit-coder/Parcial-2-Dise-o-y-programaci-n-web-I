// Reordenamiento de integrantes mediante eventos de p5.js y sus elementos HTML.
new p5(function (p) {
    p.setup = function () {
        p.noCanvas();
        p.noLoop();

        const zona = p.select("#zona-arrastre");
        if (!zona) return;

        const fichas = [...zona.elt.querySelectorAll(".ficha-arrastrable")];
        const estado = p.createP("");
        estado.id("estado-arrastre");
        estado.class("sr-only");
        estado.attribute("aria-live", "polite");
        estado.attribute("aria-atomic", "true");
        estado.parent(zona);

        zona.attribute("role", "list");
        zona.attribute("aria-label", "Integrantes del estudio. Arrastrá las tarjetas para cambiar su orden.");

        let fichaArrastrada = null;

        function actualizarPosiciones() {
            const actuales = [...zona.elt.querySelectorAll(".ficha-arrastrable")];
            actuales.forEach((ficha, indice) => {
                ficha.setAttribute("role", "listitem");
                ficha.setAttribute("aria-posinset", String(indice + 1));
                ficha.setAttribute("aria-setsize", String(actuales.length));
            });
        }

        function anunciarMovimiento(ficha) {
            const actuales = [...zona.elt.querySelectorAll(".ficha-arrastrable")];
            const posicion = actuales.indexOf(ficha) + 1;
            const nombre = ficha.querySelector("figcaption")?.textContent.trim() || "La tarjeta";
            estado.html(nombre + ", posición " + posicion + " de " + actuales.length + ".");
        }

        function mover(ficha, direccion) {
            const vecino = direccion === "anterior" ? ficha.previousElementSibling : ficha.nextElementSibling;
            if (!vecino || !vecino.classList.contains("ficha-arrastrable")) return;
            if (direccion === "anterior") zona.elt.insertBefore(ficha, vecino);
            else zona.elt.insertBefore(vecino, ficha);
            actualizarPosiciones();
            anunciarMovimiento(ficha);
        }

        function iniciarArrastre(evento, ficha) {
            if (evento.target.closest("button")) return;
            evento.preventDefault();
            fichaArrastrada = ficha;
            ficha.classList.add("arrastrando");
            document.addEventListener("pointermove", moverConPuntero);
            document.addEventListener("pointerup", terminarArrastre);
            document.addEventListener("pointercancel", terminarArrastre);
        }

        function moverConPuntero(evento) {
            if (!fichaArrastrada) return;
            const destino = document.elementFromPoint(evento.clientX, evento.clientY)?.closest(".ficha-arrastrable");
            if (!destino || destino === fichaArrastrada || !zona.elt.contains(destino)) return;

            const rect = destino.getBoundingClientRect();
            const apiladas = window.matchMedia("(max-width: 700px)").matches;
            const antes = apiladas
                ? evento.clientY < rect.top + rect.height / 2
                : evento.clientX < rect.left + rect.width / 2;
            zona.elt.insertBefore(fichaArrastrada, antes ? destino : destino.nextElementSibling);
            actualizarPosiciones();
        }

        function terminarArrastre() {
            if (!fichaArrastrada) return;
            fichaArrastrada.classList.remove("arrastrando");
            anunciarMovimiento(fichaArrastrada);
            fichaArrastrada = null;
            document.removeEventListener("pointermove", moverConPuntero);
            document.removeEventListener("pointerup", terminarArrastre);
            document.removeEventListener("pointercancel", terminarArrastre);
        }

        fichas.forEach((elemento) => {
            const ficha = p.select("#" + elemento.id);
            ficha.elt.draggable = false;
            ficha.elt.tabIndex = 0;
            ficha.attribute("aria-roledescription", "tarjeta reordenable");
            ficha.attribute("aria-grabbed", "false");
            ficha.mousePressed((evento) => iniciarArrastre(evento, elemento));

            const nombre = elemento.querySelector("figcaption").textContent.trim();
            const acciones = p.createDiv("");
            acciones.class("acciones-ficha");
            acciones.attribute("aria-label", "Cambiar posición");
            acciones.parent(ficha);

            const anterior = p.createButton("←");
            anterior.class("boton-mover");
            anterior.attribute("type", "button");
            anterior.attribute("aria-label", "Mover " + nombre + " antes");
            anterior.parent(acciones);
            anterior.elt.addEventListener("click", () => mover(elemento, "anterior"));

            const siguiente = p.createButton("→");
            siguiente.class("boton-mover");
            siguiente.attribute("type", "button");
            siguiente.attribute("aria-label", "Mover " + nombre + " después");
            siguiente.parent(acciones);
            siguiente.elt.addEventListener("click", () => mover(elemento, "siguiente"));

            elemento.addEventListener("keydown", (evento) => {
                if (["ArrowLeft", "ArrowUp"].includes(evento.key)) {
                    evento.preventDefault();
                    mover(elemento, "anterior");
                } else if (["ArrowRight", "ArrowDown"].includes(evento.key)) {
                    evento.preventDefault();
                    mover(elemento, "siguiente");
                }
            });
        });

        actualizarPosiciones();
    };
});