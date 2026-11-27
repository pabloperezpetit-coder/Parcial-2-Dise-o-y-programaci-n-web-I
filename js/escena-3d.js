// Baliza del estudio. Una instancia de p5 independiente del segundo canvas.
new p5(function (p) {
  const marco = document.getElementById('canvas-obra');
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  function ancho() { return Math.max(1, Math.round(marco.clientWidth)); }

  p.setup = function () {
    p.pixelDensity(1);
    p.createCanvas(ancho(), Math.round(ancho() * 620 / 500), p.WEBGL).parent(marco);
    p.describe('Baliza de tres niveles: una esfera suspendida entre aros inclinados sobre una base escalonada.');
    p.frameRate(30);
    p.noStroke();
  };

  p.windowResized = function () {
    p.resizeCanvas(ancho(), Math.round(ancho() * 620 / 500));
  };

  p.draw = function () {
    const t = quieto.matches ? 0 : p.millis() / 1000;
    // La cámara describe un arco suave alrededor del núcleo.
    const distancia = p.height * .99;
    const angulo = .28 + .25 * p.sin(t * .36);
    p.camera(distancia * p.sin(angulo), -distancia * .25,
             distancia * p.cos(angulo), 0, 0, 0, 0, 1, 0);
    p.background('#101326');
    p.ambientLight(92, 85, 123);
    p.directionalLight(205, 243, 255, -.4, .6, -.7);
    p.scale(p.height / 360);
    p.pointLight(255, 55, 161, 140 * p.cos(t), -100, 120);
    p.shininess(44);

    // Base y marcas radiales.
    p.push();
    p.translate(0, 92, 0);
    p.specularMaterial('#3e4165'); p.cylinder(109, 14, 64);
    p.translate(0, -10, 0);
    p.specularMaterial('#644680'); p.cylinder(93, 8, 64);
    for (let i = 0; i < 24; i++) {
      p.push(); p.rotateY(i * p.TWO_PI / 24); p.translate(0, -5, 84);
      p.emissiveMaterial(i % 3 === 0 ? '#f12e8d' : '#35b9bc');
      p.box(2, 2, i % 3 === 0 ? 10 : 5); p.pop();
    }
    p.pop();

    // El prisma de luz y los aros forman una única escultura cinética.
    p.push();
    p.translate(0, -12 + 5 * p.sin(t), 0);
    p.rotateY(t * .45);
    p.specularMaterial('#aadce2'); p.sphere(31, 32, 24);
    for (let i = 0; i < 3; i++) {
      p.push(); p.rotateY(i * p.PI / 3); p.rotateX(.55 + i * .4);
      p.specularMaterial(i === 1 ? '#ff459f' : '#35f4ef');
      p.torus(54 + i * 12, 3, 56, 10); p.pop();
    }
    p.pop();
    p.push(); p.translate(0, 54, 0); p.rotateZ(p.PI);
    p.specularMaterial('#9f73c7'); p.cone(16, 31, 8); p.pop();
  };
}, document.getElementById('canvas-obra'));
