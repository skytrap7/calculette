//Etat de la calculatrice
class Calculator {
    constructor() {
        this.currentInput = "0";
        this.previousInput = '';  
        this.operator = '';
        this.shouldResetDisplay = false;
        this.history = [];
        this.maxHistoryItems = 20;

        //Initialiser l'affichage
        this.updateDisplay();

        //Ajouter des éléments du clavier
        this.addKeyboardListeners()
    }

    //Mettre à jour l'affichage
    updateDisplay() {
        const displayElement = document.getElementById("display");
        const historyElement = document.getElementById("history");

        displayElement.textContent = this.formatNumber(this.currentInput);

        if(this.previousInput&& this.operation) {
            historyElement.textContent = `${this.formatNumber(this.previousInput)} ${this.operation}`;
        } else {
            historyElement.textContent = "";
        }
    }   

    //Formater les nombres pour l'affichage
    formatNumber(num) {
        if(num === '') return "0";
        if(num === "Error") return "Error";

        //Convertir en nombre pour vérifier la validité
        const number = parseFloat(num);
        if(isNaN(number)) return num;

        //Si c'est un entier, pas de décimales
        if(Number.isInteger(number)) {
            return number.toLocaleString('fr-FR');
        }
        //Snon, limiter à 10 décimales et supprimer les zéros inutiles
        return parseFloat(number.toFixed(10)).toLocaleString('fr-FR');
    }

    // ajouter un chiffre
    addNumber(num) {
        if(this.shouldResetDisplay) {
            this.currentInput = num;
            this.shouldResetDisplay = false;
        }

        if(this.currentInput === "0" && num !== ".") {
            this.currentInput = num;
        } else {
            this.currentInput += num;
        }

        this.updateDisplay();
        this.addButtonAnimation(document.querySelector(`button[onclick"=addNumber("${num}')"]`));
    }

    //Ajouter une décimale
    addDecimal() {
        if(this.shouldResetDisplay) {
            this.currentInput = "0.";
            this.shouldResetDisplay = false;
        }

        if(!this.currentInput.includes(".")) {
            this.currentInput += ".";
        }

        this.updateDisplay();
        this.addButtonAnimation(document.querySelector('button[onclick="addDecimal()"]'));
    }

    //Définir l'opération
    setOperation(op) {
        if(this.previousInput && this.operation && !this.shouldResetDisplay) {
            this.calculate();
        }

        this.operation = op;
        this.previousInput = this.currentInput;
        this.shouldResetDisplay = true;
        this.updateDisplay();
        this.addButtonAnimation(document.querySelector(`button[onclick="setOperation('${op}')"]`));
    }
    
    //effectuer le calcul
    calculate() {
        if(!this.previousInput || !this.operation) return;

        const prev = parseFloat(this.previousInput.replace(/\s/g, ''));
        const current = parseFloat(this.currentInput.replace(/\s/g, ''));
        
        if(isNaN(prev) || isNaN(current)) return;
        let result;
        const operation = this.operation;

        switch(operation) {
            case "+":
                result = prev + current;
                break;
            case "-":
                result = prev - current;
                break;
            case "*":
                result = prev * current;
                break;
            case "/":
                if(current === 0) {
                    this.currentInput = "Error";
                    this.shouldResetDisplay = true;
                    this.updateDisplay();
                    return;
                }
                result = prev / current;
                break;
            default:
                return;
        }

        //Ajouter à l'historique
        this.addHistory(`${this.formatNumber(this.previousInput)} ${operation} ${this.formatNumber(this.currentInput)} = ${this.formatNumber(result.toString())}`);

        this.currentInput = result.toString();
        this.previousInput = '';
        this.operation = '';
        this.shouldResetDisplay = true;
        this.updateDisplay();
        this.addButtonAnimation(document.querySelector('button[onclick="calculate()"]'));
    }

    // Effacer tout
    clearAll() {
        this.currentInput = "0";
        this.previousInput = null;
        this.operation = null;
        this.shouldResetDisplay = false;
        this.updateDisplay();
        this.addButtonAnimation(document.querySelector('button[onclick="clearAll()"]'));
    }

    // Effacer l'entree actuelle
    clearEntry() {
        this.currentInput = "0";
        this.updateDisplay();
        this.addButtonAnimation(document.querySelector('button[onclick="clearEntry()"]'));
    }

    //Supprimer le dernier caractère
    deleteLast() {
        if(this.currentInput.length>1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = "0";
        }
        this.updateDisplay();
        this.addButtonAnimation(document.querySelector('button[onclick="deleteLast()"]'));
    }

    //Ajouter à l'historique
    addHistory(caculation) {
        this.history.unshift(caculation);

        //limiter le nombre d'éléments dans l'historique
        if(this.history.length > this.maxHistoryItems) {
           this.history.slice(0, this.maxHistoryItems);
        }
        this.updateHistoryDisplay();
    }

    //Mettre à jour l'affichage de l'historique
    updateHistoryDisplay() {
        const historyList = document.getElementById("history-list");
        historyList.innerHTML = '';

        this.history.forEach(item => {
            const historyItem = document.createElement("div");
            historyItem.className = "history-item";
            historyItem.textContent = item;
            historyItem.onclick = () => this.useHistoryItem(item);
            historyList.appendChild(historyItem);
        });
    }

    //Utiliser un élément de l'historique
    useHistoryResyult(calculation) {
        const result = calculation.split("=")[1];
        if(result) {
            this.currentInput = result.replace(/\s/g, '');
            this.shouldResetDisplay = true;
            this.updateDisplay();
        }
    }

    //Effacer l'historique
    clearHistory() {
        this.history = [];
        this.updateHistoryDisplay();
    }

    //Animation des boutons
    addButtonAnimation(button) {
        if(!button){
            button.classList.add("active");
            setTimeout(() => button.classList.remove("active"), 100);   
        }
    }

    //Gestion du clavier
    addKeyboardListeners() {
        document.addEventListener("keydown", (event) => {
            event.preventDefault();

            if((event.key >= '0' && event.key <= '9')) {
                this.addNumber(event.key);
            } else if(event.key === '.') {
                this.addDecimal();
            } else if (event.key === '+') {
                this.setOperation('+');
            } else if (event.key === '-') {
                this.setOperation('-');
            } else if (event.key === '*') {
                this.setOperation('*');
            } else if (event.key === '/') {
                this.setOperation('/');
            } else if (event.key === 'Enter' || event.key === '=') {
                this.calculate();
            } else if (event.key === 'Backspace') {
                this.deleteLast();
            } else if (event.key === 'Escape') {
                this.clearAll();
            }
        }); 
    }   
}

//Créer un instance de la calculatrice
const calc = new Calculator();

//Fonctions globales pour les boutons HTML
function addNumber(num) { calc.addNumber(num); }
function addDecimal() { calc.addDecimal(); }
function setOperation(op) { calc.setOperation(op); }
function calculate() { calc.calculate(); }
function clearAll() { calc.clearAll(); }       
function clearEntry() { calc.clearEntry(); }
function deleteLast() { calc.deleteLast(); }
function clearHistory() { calc.clearHistory();}


