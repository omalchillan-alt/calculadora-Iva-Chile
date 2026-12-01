// Simulación de eventos de teclado físico (manejarTeclado)

function crearSimuladorTeclado() {
    let preventDefaultLlamado = false;
    const calc = {
        montoRaw: '',
        montoDisplay: '',
        valorPrevio: null,
        operador: null,
        esperandoNuevoNumero: false,
        historialOperacion: '',
        netoSII: 0,
        ivaSII: 0,
        totalSII: 0,

        agregarDigito(d) {
            if (this.esperandoNuevoNumero) {
                this.montoRaw = d;
                this.esperandoNuevoNumero = false;
            } else {
                this.montoRaw = (this.montoRaw === '0' ? '' : this.montoRaw) + d;
            }
            this.montoDisplay = parseInt(this.montoRaw, 10).toLocaleString('es-CL');
            this.calcular();
        },

        ejecutarOperacion(op) {
            const val = parseFloat(this.montoRaw) || 0;
            if (this.operador && !this.esperandoNuevoNumero) {
                this.resolverAritmetica();
            } else {
                this.valorPrevio = val;
            }
            this.operador = op;
            this.historialOperacion = `${this.valorPrevio} ${op}`;
            this.esperandoNuevoNumero = true;
        },

        resolverAritmetica() {
            if (!this.operador || this.valorPrevio === null) return;
            const b = parseFloat(this.montoRaw) || 0;
            const a = this.valorPrevio;
            let res = 0;
            if (this.operador === '+') res = a + b;
            if (this.operador === '-') res = a - b;
            if (this.operador === '*') res = a * b;
            if (this.operador === '/') res = b !== 0 ? a / b : 0;
            this.montoRaw = res.toString();
            this.montoDisplay = res.toLocaleString('es-CL');
            this.valorPrevio = res;
            this.operador = null;
            this.esperandoNuevoNumero = true;
            this.calcular();
        },

        calcular() {
            const val = parseFloat(this.montoRaw) || 0;
            this.totalSII = val;
            this.netoSII = Math.round(val / 1.19);
            this.ivaSII = this.totalSII - this.netoSII;
        },

        manejarTeclado(e) {
            preventDefaultLlamado = false;
            const fakeEvent = {
                ...e,
                preventDefault: () => { preventDefaultLlamado = true; }
            };

            if (e.ctrlKey || e.metaKey || e.altKey) return;

            if (e.key >= '0' && e.key <= '9') {
                fakeEvent.preventDefault();
                this.agregarDigito(e.key);
                return;
            }

            if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/' || e.key === 'x' || e.key === 'X') {
                fakeEvent.preventDefault();
                const op = (e.key === 'x' || e.key === 'X' || e.key === '*') ? '*' : e.key;
                this.ejecutarOperacion(op);
                return;
            }

            if (e.key === 'Enter' || e.key === '=') {
                fakeEvent.preventDefault();
                this.resolverAritmetica();
                return;
            }
        }
    };

    return { calc, wasPreventDefault: () => preventDefaultLlamado };
}

// PRUEBAS DE SIMULACIÓN DE TECLADO FÍSICO
const sim = crearSimuladorTeclado();
const c = sim.calc;

// 1. Simular teclear '1', '0', '0', '0'
['1','0','0','0'].forEach(k => c.manejarTeclado({ key: k, target: { tagName: 'INPUT' } }));
console.log('1. Tecleó 1000:', c.montoRaw === '1000', `(montoRaw = ${c.montoRaw})`);

// 2. Simular presionar tecla '+' en el teclado
c.manejarTeclado({ key: '+', target: { tagName: 'INPUT' } });
console.log('2. Presionó +:', c.operador === '+', `(operador = ${c.operador})`);

// 3. Simular teclear '5', '0', '0'
['5','0','0'].forEach(k => c.manejarTeclado({ key: k, target: { tagName: 'INPUT' } }));
console.log('3. Tecleó 500:', c.montoRaw === '500', `(montoRaw = ${c.montoRaw})`);

// 4. Simular presionar 'Enter'
c.manejarTeclado({ key: 'Enter', target: { tagName: 'INPUT' } });
console.log('4. Presionó Enter -> Suma 1500:', c.montoRaw === '1500', `(montoRaw = ${c.montoRaw})`);

// 5. Simular presionar '*' para multiplicar
c.manejarTeclado({ key: '*', target: { tagName: 'INPUT' } });
console.log('5. Presionó *:', c.operador === '*');

// 6. Simular teclear '2' y presionar '='
c.manejarTeclado({ key: '2', target: { tagName: 'INPUT' } });
c.manejarTeclado({ key: '=', target: { tagName: 'INPUT' } });
console.log('6. Presionó = -> Multiplicación 3000:', c.montoRaw === '3000', `(montoRaw = ${c.montoRaw})`);

// 7. Simular presionar 'x' (tecla x en laptop) para multiplicar
c.manejarTeclado({ key: 'x', target: { tagName: 'INPUT' } });
console.log('7. Presionó x (laptop):', c.operador === '*');

c.manejarTeclado({ key: '3', target: { tagName: 'INPUT' } });
c.manejarTeclado({ key: 'Enter', target: { tagName: 'INPUT' } });
console.log('8. 3000 x 3 = 9000:', c.montoRaw === '9000', `(montoRaw = ${c.montoRaw})`);

if (c.montoRaw === '9000' && c.totalSII === 9000) {
    console.log('TODO EL FLUJO DE TECLADO FUNCIONA 100% PERFECTO!');
}
