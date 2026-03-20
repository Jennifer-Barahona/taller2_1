//Aqui guardamos el canvas y lo que se necesita para el
const cvs = document.getElementById('canvas');
const ctx = cvs.getContext('2d');
const H = cvs.height;
const W = cvs.width;

// Funcion para dibujar puntos
function drawPoint(ctx, x, y, size) {
    // Dibuja un punto centrado en la coordenada (x,y)
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
}

//Funcion para limpiar el canvas
function limpiar() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    document.getElementById('error').innerText = "";
}

//Funcion para el algoritmo DDA
function drawDDA(x1, y1, x2, y2, size) {
    let dx = x2 - x1, dy = y2 - y1;
    let pasos = Math.max(Math.abs(dx), Math.abs(dy));
    let xInc = dx / pasos, yInc = dy / pasos;
    let x = x1, y = y1;
    for (let i = 0; i <= pasos; i++) {
        //usamos la funcion para dibujar puntos
        drawPoint(ctx, Math.round(x), Math.round(y), size);
        x += xInc; y += yInc;
    }
}
//Funcion para el algoritmo Bresenham
function drawBresenham(x1, y1, x2, y2, size) {
    let dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
    let sx = x1 < x2 ? 1 : -1, sy = y1 < y2 ? 1 : -1;
    let err = dx - dy;
    while (true) {
        //usamos la funcion para dibujar puntos
        drawPoint(ctx, x1, y1, size);
        if (x1 === x2 && y1 === y2) break;
        let e2 = 2 * err;
        if (e2 > -dy) { err -= dy; x1 += sx; }
        if (e2 < dx) { err += dx; y1 += sy; }
    }
}
//Funcion para las coordenadas cartesianas
function canvasToCartesiana(p1, height) {
    return [p1.x, height - p1.y];
}


//Funcion para dibujar una linea
function drawLine(x1, y1, x2, y2, size, method) {
    //Arreglo de x & y
    let p1 = { x: x1, y: y1 };
    let p2 = { x: x2, y: y2 };
    //Usamos esta funcion para usar las coordenadas corregidas en las otras funciones
    let c1 = canvasToCartesiana(p1, H);
    let c2 = canvasToCartesiana(p2, H);

    if (method === "DDA") {
        //usamos la funcion DDA
        drawDDA(c1[0], c1[1], c2[0], c2[1], size);
    } else {
        //Usamos la funcion Bresenham
        drawBresenham(c1[0], c1[1], c2[0], c2[1], size);
    }
}

//Para ver los vertices del triangulo
function vertices(x1, y1, x2, y2, x3, y3) {
    let p1 = { x: x1, y: y1 };
    let p2 = { x: x2, y: y2 };
    let p3 = { x: x3, y: y3 };

    let c1 = canvasToCartesiana(p1, H);
    let c2 = canvasToCartesiana(p2, H);
    let c3 = canvasToCartesiana(p3, H);

    drawPoint(ctx, c1[0], c1[1], 5);
    drawPoint(ctx, c2[0], c2[1], 5);
    drawPoint(ctx, c3[0], c3[1], 5);
}


// Funcion para guardar coordenadas y graficar
function ejecutar() {
    //Se capturan los valores de las coordenadas 
    let x1 = parseInt(document.getElementById('x1').value);
    let y1 = parseInt(document.getElementById('y1').value);
    let x2 = parseInt(document.getElementById('x2').value);
    let y2 = parseInt(document.getElementById('y2').value);
    let x3 = parseInt(document.getElementById('x3').value);
    let y3 = parseInt(document.getElementById('y3').value);
    let size = parseInt(document.getElementById('size').value);
    let method = document.getElementById('method').value;

    //Se valida que se hayan ingresado todas las coordenadas 
    if (isNaN(x1) || isNaN(y1) || isNaN(x2) || isNaN(y2) || isNaN(x3) || isNaN(y3)) {
        document.getElementById("error").innerText = "Ingrese todas las coordenadas.";
        return;

    }
    //Se valida que no se hayan ingresado numeros negativos
    if (x1 < 0 || y1 < 0 || x2 < 0 || y2 < 0 || x3 < 0 || y3 < 0) {
        document.getElementById("error").innerText = "No se permiten numeros negativos.";
        return;

    }

    //Se usa la formua del area para validar que los puntos no sean colineales
    let area = Math.abs((x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2)) / 2);
    if (area === 0) {
        document.getElementById('error').innerText = "Los puntos no forman un triángulo.";
        return;
    }

    limpiar();
    document.getElementById('error').innerText = "Los puntos forman un triángulo.";

    // --- OPTIMIZACIÓN ---
    // Convertimos las coordenadas una sola vez aquí
    // llamamos la función canvasToCartesiana y guardamos el resultado
    let c1 = canvasToCartesiana({ x: x1, y: y1 }, H);
    let c2 = canvasToCartesiana({ x: x2, y: y2 }, H);
    let c3 = canvasToCartesiana({ x: x3, y: y3 }, H);

    // Dibujar vértices con los puntos ya convertidos
    drawPoint(ctx, c1[0], c1[1], 5);
    drawPoint(ctx, c2[0], c2[1], 5);
    drawPoint(ctx, c3[0], c3[1], 5);

    // Dibujar ejes
    ctx.fillStyle = "#1d2e1b";
    if (method === "DDA") {
        drawDDA(0, H, W, H, 3); // Eje X
        drawDDA(0, H, 0, 0, 3); // Eje Y
    } else {
        drawBresenham(0, H, W, H, 3);
        drawBresenham(0, H, 0, 0, 3);
    }

    // Graficamos el triángulo con los puntos ya convertidos
    ctx.fillStyle = "purple";
    if (method === "DDA") {
        drawDDA(c1[0], c1[1], c2[0], c2[1], size);
        drawDDA(c2[0], c2[1], c3[0], c3[1], size);
        drawDDA(c3[0], c3[1], c1[0], c1[1], size);
    } else {
        drawBresenham(c1[0], c1[1], c2[0], c2[1], size);
        drawBresenham(c2[0], c2[1], c3[0], c3[1], size);
        drawBresenham(c3[0], c3[1], c1[0], c1[1], size);
    }

    // Dibujar números en los ejes
    ctx.fillStyle = "black";
    ctx.font = "12px Arial";
    for (let i = 0; i <= W; i += 50) ctx.fillText(i, i, H - 5);
    for (let i = 0; i <= H; i += 50) ctx.fillText(i, 5, H - i);
}

