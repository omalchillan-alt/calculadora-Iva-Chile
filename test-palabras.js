// Suite de pruebas para verificar la conversión del valor total en palabras
const fs = require('fs');

const appJs = fs.readFileSync('app.js', 'utf8');

// Validar sintaxis JS completa de app.js
new Function(appJs);

// Extraer e instanciar calculadoraIva en un entorno mínimo
const fnFactory = new Function('window', 'navigator', 'document', appJs + '\nreturn calculadoraIva();');
const calc = fnFactory({ addEventListener: () => {} }, {}, {});

const casos = [
    [0, false, 'cero pesos'],
    [1, false, 'un peso'],
    [15, false, 'quince pesos'],
    [21, false, 'veintiún pesos'],
    [100, false, 'cien pesos'],
    [101, false, 'ciento un pesos'],
    [521, false, 'quinientos veintiún pesos'],
    [1000, false, 'mil pesos'],
    [17850, false, 'diecisiete mil ochocientos cincuenta pesos'],
    [21000, false, 'veintiún mil pesos'],
    [119000, false, 'ciento diecinueve mil pesos'],
    [1000000, false, 'un millón de pesos'],
    [2000000, false, 'dos millones de pesos'],
    [1250300, false, 'un millón doscientos cincuenta mil trescientos pesos'],
    [1000.5, true, 'mil pesos con cincuenta centavos'],
    [1.01, true, 'un peso con un centavo']
];

let fallos = 0;
casos.forEach(([valor, conDec, esperado], idx) => {
    const obtenido = calc.numeroAPalabras(valor, conDec);
    if (obtenido === esperado) {
        console.log(`[PASS] (${idx + 1}/${casos.length}) ${valor} -> "${obtenido}"`);
    } else {
        fallos++;
        console.error(`[FAIL] (${idx + 1}/${casos.length}) ${valor} -> Esperado: "${esperado}", Obtenido: "${obtenido}"`);
    }
});

if (fallos > 0) {
    process.exit(1);
}
console.log(`\nTotal: ${casos.length} de ${casos.length} pruebas en palabras exitosas.`);
