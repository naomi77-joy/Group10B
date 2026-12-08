// ==============================
// VIRTUAL PHYSICS LAB
// Part 1
// ==============================

const experiments = {

reflection:{

title:"Reflection of Light",

image:"/images/reflection.png",

aim:"To study the laws of reflection using a plane mirror.",

theory:"When a ray of light falls on a smooth surface, it gets reflected. The angle of incidence is always equal to the angle of reflection.",

apparatus:"Plane Mirror, Ray Box, Protractor, White Sheet",

formula:"∠i = ∠r",

result:"The angle of incidence is equal to the angle of reflection.",

procedure:[

"Fix the mirror vertically.",

"Direct the light ray towards the mirror.",

"Measure the angle of incidence.",

"Observe the reflected ray.",

"Compare both angles."

],

quiz:{

question:"The angle of incidence is equal to?",

options:[

"Angle of Reflection",

"90°",

"45°",

"Angle of Refraction"

],

answer:0

},

simulation:"reflection"

},

//--------------------------------------------

refraction:{

title:"Refraction of Light",

image:"/images/refraction.png",

aim:"To study refraction through a glass slab.",

theory:"Light bends while travelling from one medium to another because its speed changes.",

apparatus:"Glass Slab, Ray Box, Scale",

formula:"n = sin i / sin r",

result:"Light bends towards the normal in a denser medium.",

procedure:[

"Place the glass slab.",

"Pass the light ray.",

"Mark incident ray.",

"Mark refracted ray.",

"Measure both angles."

],

quiz:{

question:"Refraction occurs because",

options:[

"Change in speed of light",

"Reflection",

"Gravity",

"Heat"

],

answer:0

},

simulation:"refraction"

},

//--------------------------------------------

motion:{

title:"Motion",

image:"/images/motion.png",

aim:"To study uniform motion.",

theory:"Motion is the change in position of an object with time.",

apparatus:"Toy Car, Stopwatch",

formula:"Speed = Distance / Time",

result:"Uniform motion has constant speed.",

procedure:[

"Mark starting point.",

"Start stopwatch.",

"Move object.",

"Measure distance.",

"Calculate speed."

],

quiz:{

question:"SI Unit of Speed?",

options:[

"m/s",

"Newton",

"Joule",

"Watt"

],

answer:0

},

simulation:"motion"

},

//--------------------------------------------

force:{

title:"Force and Laws of Motion",

image:"/images/force.png",

aim:"To verify Newton's Second Law.",

theory:"Force equals mass multiplied by acceleration.",

apparatus:"Block, Spring Balance",

formula:"F = ma",

result:"Force increases with acceleration.",

procedure:[

"Apply force.",

"Measure acceleration.",

"Increase force.",

"Observe changes.",

"Record."

],

quiz:{

question:"Newton is unit of?",

options:[

"Force",

"Work",

"Power",

"Energy"

],

answer:0

},

simulation:"force"

},

//--------------------------------------------

gravitation:{

title:"Gravitation",

image:"/images/gravitation.png",

aim:"To study gravitational force.",

theory:"Every object attracts every other object with a force called gravitation.",

apparatus:"Ball, Earth Model",

formula:"F = G(m₁m₂)/r²",

result:"Gravitational force decreases with increasing distance.",

procedure:[

"Take two objects.",

"Observe gravitational attraction.",

"Change the distance.",

"Compare force.",

"Record the observations."

],

quiz:{

question:"Who discovered the law of gravitation?",

options:[

"Isaac Newton",

"Albert Einstein",

"Galileo",

"Faraday"

],

answer:0

},

simulation:"gravitation"

},

//--------------------------------------------

sound:{

title:"Sound",

image:"/images/sound.png",

aim:"To study sound produced by vibrations.",

theory:"Sound is produced due to the vibration of objects.",

apparatus:"Tuning Fork, Water Bowl",

formula:"v = f × λ",

result:"Sound is produced by vibrating bodies.",

procedure:[

"Strike the tuning fork.",

"Observe the vibration.",

"Touch water surface.",

"Notice ripples.",

"Record observations."

],

quiz:{

question:"Sound is produced by?",

options:[

"Vibrations",

"Light",

"Gravity",

"Heat"

],

answer:0

},

simulation:"sound"

},

//--------------------------------------------

electricity:{

title:"Electricity",

image:"/images/electricity.png",

aim:"To verify Ohm's Law.",

theory:"Current is directly proportional to voltage when temperature remains constant.",

apparatus:"Battery, Resistor, Ammeter, Voltmeter",

formula:"V = I × R",

result:"Ohm's Law is verified.",

procedure:[

"Connect the circuit.",

"Increase voltage.",

"Measure current.",

"Record readings.",

"Plot graph."

],

quiz:{

question:"SI Unit of Current?",

options:[

"Ampere",

"Volt",

"Ohm",

"Watt"

],

answer:0

},

simulation:"electricity"

},

//--------------------------------------------

eye:{

title:"Human Eye",

image:"/images/eye.png",

aim:"To study the structure of the human eye.",

theory:"The eye focuses light on the retina to produce vision.",

apparatus:"Human Eye Model",

formula:"Power = 1/f",

result:"The human eye forms images on the retina.",

procedure:[

"Observe the eye model.",

"Identify the cornea.",

"Identify the lens.",

"Locate the retina.",

"Study image formation."

],

quiz:{

question:"Image is formed on?",

options:[

"Retina",

"Cornea",

"Iris",

"Pupil"

],

answer:0

},

simulation:"eye"

},

//--------------------------------------------

magnetism:{

title:"Magnetic Effects of Electric Current",

image:"/images/magnetism.png",

aim:"To study the magnetic field around a current-carrying conductor.",

theory:"An electric current flowing through a conductor produces a magnetic field around it.",

apparatus:"Battery, Wire, Compass Needle",

formula:"B ∝ I",

result:"A magnetic field is produced around the conductor.",

procedure:[

"Connect the circuit.",

"Place the compass near the wire.",

"Switch ON the current.",

"Observe needle deflection.",

"Record observations."

],

quiz:{

question:"Current produces?",

options:[

"Magnetic Field",

"Gravity",

"Pressure",

"Heat only"

],

answer:0

},

simulation:"magnetism"

},

//--------------------------------------------

energy:{

title:"Work and Energy",

image:"/images/energy.png",

aim:"To study work done and energy transformation.",

theory:"Work is done when a force causes displacement. Energy is the capacity to do work.",

apparatus:"Spring, Block, Scale",

formula:"Work = Force × Distance",

result:"Work is directly proportional to force and displacement.",

procedure:[

"Apply force.",

"Move the object.",

"Measure distance.",

"Calculate work done.",

"Record readings."

],

quiz:{

question:"SI Unit of Work?",

options:[

"Joule",

"Newton",

"Watt",

"Ohm"

],

answer:0

},

simulation:"energy"

},

//--------------------------------------------

energy10:{

title:"Sources of Energy",

image:"/images/sources.png",

aim:"To compare renewable and non-renewable energy sources.",

theory:"Renewable energy can be replenished naturally while non-renewable energy is limited.",

apparatus:"Charts and Models",

formula:"Efficiency = (Useful Output / Total Input) × 100",

result:"Renewable sources are cleaner and sustainable.",

procedure:[

"Observe different energy sources.",

"Compare renewable and non-renewable sources.",

"List advantages.",

"List disadvantages.",

"Draw conclusion."

],

quiz:{

question:"Which is a renewable source?",

options:[

"Solar Energy",

"Coal",

"Petrol",

"Diesel"

],

answer:0

},

simulation:"energy"

}

};

//--------------------------------------------
// LOAD EXPERIMENT
//--------------------------------------------

const params = new URLSearchParams(window.location.search);

const topic = params.get("topic");

const exp = experiments[topic];

if(exp){

document.getElementById("title").innerHTML = exp.title;

document.getElementById("aim").innerHTML = exp.aim;

document.getElementById("theory").innerHTML = exp.theory;

document.getElementById("apparatus").innerHTML = exp.apparatus;

document.getElementById("formula").innerHTML = exp.formula;

document.getElementById("result").innerHTML = exp.result;

document.getElementById("experimentImage").src = exp.image;

const procedure = document.getElementById("procedure");

procedure.innerHTML = "";

exp.procedure.forEach(step=>{

const li=document.createElement("li");

li.innerHTML=step;

procedure.appendChild(li);

});

//--------------------------------------------
// LOAD QUIZ
//--------------------------------------------

const quizQuestion = document.getElementById("quizQuestion");
const quizOptions = document.getElementById("quizOptions");

if (quizQuestion && quizOptions) {

    quizQuestion.innerHTML = exp.quiz.question;

    quizOptions.innerHTML = "";

    exp.quiz.options.forEach((option, index) => {

        const button = document.createElement("button");

        button.className = "quiz-option";

        button.innerHTML = option;

        button.onclick = function () {

            checkAnswer(index);

        };

        quizOptions.appendChild(button);

    });

}

}

//--------------------------------------------
// CHECK QUIZ ANSWER
//--------------------------------------------

function checkAnswer(selected){

const correct = experiments[topic].quiz.answer;

const result = document.getElementById("quizResult");

if(selected === correct){

result.innerHTML = "✅ Correct Answer";

result.style.color = "limegreen";

if(typeof confetti !== "undefined"){

confetti({

particleCount:120,

spread:90,

origin:{y:0.6}

});

}

}
else{

result.innerHTML = "❌ Wrong Answer";

result.style.color = "red";

}

}

//--------------------------------------------
// VIRTUAL EXPERIMENT
//--------------------------------------------

const slider = document.getElementById("slider");

const reading = document.getElementById("reading");

const progress = document.getElementById("progressBar");

if(slider){

slider.oninput = function(){

reading.innerHTML = "Reading : " + this.value;

progress.style.width = this.value + "%";

};

}

//--------------------------------------------
// START EXPERIMENT
//--------------------------------------------

function startExperiment(){

let value = 0;

slider.value = 0;

progress.style.width = "0%";

reading.innerHTML = "Reading : 0";

const timer = setInterval(function(){

value++;

slider.value = value;

reading.innerHTML = "Reading : " + value;

progress.style.width = value + "%";

drawSimulation(value);

if(value >= 100){

clearInterval(timer);

if(typeof confetti !== "undefined"){

confetti({

particleCount:200,

spread:120,

origin:{y:0.6}

});

}

alert("🎉 Experiment Completed Successfully!");

}

},40);

}

//--------------------------------------------
// CANVAS VISUALIZATION
//--------------------------------------------

const canvas = document.getElementById("simulationCanvas");

if(canvas){

const ctx = canvas.getContext("2d");

function drawSimulation(value){

ctx.clearRect(0,0,canvas.width,canvas.height);

switch(exp.simulation){

case "motion":

ctx.fillStyle="blue";

ctx.fillRect(20+value*5,150,80,40);

ctx.fillStyle="black";

ctx.beginPath();
ctx.arc(40+value*5,195,10,0,Math.PI*2);
ctx.fill();

ctx.beginPath();
ctx.arc(90+value*5,195,10,0,Math.PI*2);
ctx.fill();

break;

case "reflection":

ctx.strokeStyle="gray";
ctx.lineWidth=4;

ctx.beginPath();
ctx.moveTo(350,20);
ctx.lineTo(350,280);
ctx.stroke();

ctx.strokeStyle="red";

ctx.beginPath();
ctx.moveTo(80,80);
ctx.lineTo(350,150);
ctx.stroke();

ctx.strokeStyle="green";

ctx.beginPath();
ctx.moveTo(350,150);
ctx.lineTo(550,80+value);
ctx.stroke();

break;

case "electricity":

ctx.strokeStyle="black";
ctx.lineWidth=3;

ctx.strokeRect(80,100,400,100);

ctx.fillStyle="yellow";

ctx.beginPath();
ctx.arc(280,150,25,0,Math.PI*2);
ctx.fill();

ctx.fillStyle="orange";

ctx.beginPath();
ctx.arc(280,150,value/4,0,Math.PI*2);
ctx.fill();

break;

default:

ctx.fillStyle="steelblue";

ctx.fillRect(100,100,value*4,40);

ctx.fillStyle="black";

ctx.font="20px Arial";

ctx.fillText(exp.title,100,70);

}

}

drawSimulation(0);

}

//--------------------------------------------
// RESET
//--------------------------------------------

function resetExperiment(){

slider.value=0;

reading.innerHTML="Reading : 0";

progress.style.width="0%";

if(canvas){

drawSimulation(0);

}

}