// El grito: un rostro voxel que se ensambla con cubos y luces móviles.
new p5(function (p) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const BASE_W = 500;
    const BASE_H = 375;
    const cubos = [];
    const celda = 18;
    const tonosPiel = ["#ead0c2", "#d9b2b0", "#c89ab0", "#f0c7ac", "#ab779f"];
    let inicio = 0;

    function agregarCubo(columna, fila, tipo) {
        const x = columna * celda;
        const y = fila * celda - 10;
        const z = p.random(-10, 10);
        const angulo = p.random(p.TWO_PI);
        cubos.push({
            tipo,
            color: tonosPiel[p.floor(p.random(tonosPiel.length))],
            destino: { x, y, z },
            origen: {
                x: x + p.random(-260, 260),
                y: y + p.random(-320, 320),
                z: z + p.random(-260, 260)
            },
            demora: p.random(0, 1.15),
            fase: angulo,
            tamano: p.random(14, 16)
        });
    }

    function armarRostro() {
        for (let fila = -10; fila <= 10; fila++) {
            for (let columna = -7; columna <= 7; columna++) {
                const ovalo = (columna / 7) ** 2 + (fila / 10) ** 2;
                if (ovalo > 1) continue;

                const ojoIzq = Math.sqrt(((columna + 3) / 1.35) ** 2 + ((fila + 3) / 1.55) ** 2);
                const ojoDer = Math.sqrt(((columna - 3) / 1.35) ** 2 + ((fila + 3) / 1.55) ** 2);
                const boca = Math.sqrt((columna / 1.2) ** 2 + ((fila - 4) / 2.45) ** 2);

                if (ojoIzq < 0.62 || ojoDer < 0.62 || boca < 0.72) continue;

                let tipo = "cara";
                if (ojoIzq < 1.18 || ojoDer < 1.18) tipo = "ojera";
                if (boca < 1.12) tipo = "boca";
                if (fila >= -1 && fila <= 2 && Math.abs(columna) <= 1) tipo = "nariz";
                agregarCubo(columna, fila, tipo);
            }
        }

        // Dos manos geométricas que abrazan los laterales del rostro.
        for (const lado of [-1, 1]) {
            for (let paso = 0; paso <= 8; paso++) {
                const fila = paso - 2;
                const columna = 7 + Math.floor(paso * 0.16);
                agregarCubo(lado * columna, fila, "mano");
                if (paso < 6) agregarCubo(lado * (columna + 1), fila + 1, "mano");
            }
        }
    }

    function anchoCanvas() {
        const marco = document.getElementById("canvas-3d");
        return marco ? Math.max(1, Math.round(marco.clientWidth)) : BASE_W;
    }

    function altoCanvas() {
        return Math.round(anchoCanvas() * BASE_H / BASE_W);
    }

    p.setup = function () {
        p.pixelDensity(1);
        p.createCanvas(anchoCanvas(), altoCanvas(), p.WEBGL).parent("canvas-3d");
        p.frameRate(30);
        p.noStroke();
        p.describe("Rostro tridimensional inspirado en El grito, formado por cubos que se ensamblan bajo luces cian y magenta.");
        armarRostro();
        inicio = p.millis();
        if (reduceMotion.matches) p.noLoop();
    };

    p.windowResized = function () {
        p.resizeCanvas(anchoCanvas(), altoCanvas());
    };

    p.draw = function () {
        const tiempo = reduceMotion.matches ? 5 : (p.millis() - inicio) / 1000;
        p.background("#090a18");
        p.ambientLight(48, 42, 72);
        p.directionalLight(180, 190, 225, -0.4, 0.6, -1);
        p.pointLight(255, 48, 145, 190 * p.sin(tiempo * 0.8), -80, 190 * p.cos(tiempo * 0.8));
        p.pointLight(36, 225, 255, -170 * p.cos(tiempo * 0.65), 100, 170 * p.sin(tiempo * 0.65));
        p.shininess(48);
        p.scale(Math.min(p.width / 300, p.height / 390));
        p.rotateY(reduceMotion.matches ? -0.08 : p.sin(tiempo * 0.28) * 0.13 - 0.08);
        p.rotateX(reduceMotion.matches ? 0.03 : p.sin(tiempo * 0.2) * 0.035);

        for (const cubo of cubos) {
            const progreso = reduceMotion.matches ? 1 : p.constrain((tiempo - cubo.demora) / 2.1, 0, 1);
            const suave = 1 - (1 - progreso) ** 3;
            const x = p.lerp(cubo.origen.x, cubo.destino.x, suave) + p.sin(tiempo * 1.4 + cubo.fase) * (1 - suave) * 7;
            const y = p.lerp(cubo.origen.y, cubo.destino.y, suave) + p.cos(tiempo * 1.2 + cubo.fase) * (1 - suave) * 7;
            const z = p.lerp(cubo.origen.z, cubo.destino.z, suave) + p.sin(tiempo + cubo.fase) * 2;

            p.push();
            p.translate(x, y, z);
            if (cubo.tipo === "ojera") p.emissiveMaterial("#211328");
            else if (cubo.tipo === "boca") p.emissiveMaterial("#631d52");
            else if (cubo.tipo === "nariz") p.specularMaterial("#f5c0a9");
            else if (cubo.tipo === "mano") p.specularMaterial(tiempo % 2 < 1 ? "#9b9bd1" : "#d0b2c8");
            else p.specularMaterial(cubo.color);
            p.box(cubo.tamano);
            p.pop();
        }
    };
});