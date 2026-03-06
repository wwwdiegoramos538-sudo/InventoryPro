function onScanSuccess(decodedText) {

    const movimiento = guardarMovimiento(decodedText, modo);
   //este espacio de aqui bueno esta constante la hiba a usar para guardar como un tipo tabla de historial pero no me da el tiempo//
}
//constante para el scaner//
const scanner = new Html5QrcodeScanner(
    "lector",
    { fps: 10, qrbox: 250 },
    false
);

scanner.render(onScanSuccess);