const experiments = {
    vernier: {
        title: "Vernier Calipers",
        aim: "To measure the diameter of a small spherical/cylindrical object using Vernier Calipers.",
        apparatus: "Vernier Calipers, Sphere/Cylinder",
        theory: "Vernier Calipers are used to measure dimensions accurately using the Vernier principle.",
        procedure: [
            "Find the least count of the Vernier Calipers.",
            "Place the object between the jaws.",
            "Note the main scale reading.",
            "Note the Vernier scale reading.",
            "Calculate the total reading."
        ],
        result: "The diameter of the object is measured accurately."
    },

    screw: {
        title: "Screw Gauge",
        aim: "To measure the thickness of a wire using Screw Gauge.",
        apparatus: "Screw Gauge, Wire",
        theory: "A screw gauge measures very small dimensions accurately.",
        procedure: [
            "Determine the least count.",
            "Place the wire between the anvil and spindle.",
            "Rotate the thimble gently.",
            "Record the readings.",
            "Calculate the thickness."
        ],
        result: "Thickness of the wire is determined."
    },

    pendulum: {
        title: "Simple Pendulum",
        aim: "To determine the acceleration due to gravity (g).",
        apparatus: "Stand, String, Bob, Stopwatch",
        theory: "The time period of a simple pendulum depends on its length and gravity.",
        procedure: [
            "Measure the length of the pendulum.",
            "Give a small displacement.",
            "Measure the time for 20 oscillations.",
            "Calculate the time period.",
            "Determine g."
        ],
        result: "Acceleration due to gravity is calculated."
    },

    young: {
        title: "Young's Modulus",
        aim: "To determine Young's Modulus using Searle's apparatus.",
        apparatus: "Searle's apparatus, Wire, Weights",
        theory: "Young's Modulus measures the elasticity of a material.",
        procedure: [
            "Fix the wire.",
            "Apply weights gradually.",
            "Measure extension.",
            "Record observations.",
            "Calculate Young's Modulus."
        ],
        result: "Young's Modulus is determined."
    },

    surface: {
        title: "Surface Tension",
        aim: "To determine surface tension by capillary rise method.",
        apparatus: "Capillary tube, Beaker, Liquid",
        theory: "Surface tension causes liquid to rise in a narrow tube.",
        procedure: [
            "Dip the capillary tube.",
            "Measure the rise of liquid.",
            "Record readings.",
            "Use the formula.",
            "Calculate surface tension."
        ],
        result: "Surface tension is determined."
    },

    viscosity: {
        title: "Viscosity of Liquid",
        aim: "To determine the coefficient of viscosity using Stokes' method.",
        apparatus: "Glass tube, Glycerine, Steel ball",
        theory: "Viscosity is the resistance offered by a liquid to flow.",
        procedure: [
            "Drop the steel ball.",
            "Measure the time taken.",
            "Calculate velocity.",
            "Use Stokes' formula.",
            "Determine viscosity."
        ],
        result: "Coefficient of viscosity is calculated."
    },

    lens: {
        title: "Convex Lens",
        aim: "To determine the focal length of a convex lens.",
        apparatus: "Convex Lens, Screen, Candle",
        theory: "A convex lens converges light rays to its focus.",
        procedure: [
            "Place the candle.",
            "Move the screen.",
            "Obtain a sharp image.",
            "Measure distances.",
            "Calculate focal length."
        ],
        result: "Focal length is determined."
    },

    mirror: {
        title: "Concave Mirror",
        aim: "To determine the focal length of a concave mirror.",
        apparatus: "Concave Mirror, Screen, Candle",
        theory: "A concave mirror forms a real image of an object placed beyond the focus.",
        procedure: [
            "Place the object.",
            "Adjust the screen.",
            "Obtain a clear image.",
            "Measure distances.",
            "Calculate focal length."
        ],
        result: "Focal length is determined."
    }
};

const params = new URLSearchParams(window.location.search);
const exp = params.get("exp");

if (experiments[exp]) {
    document.getElementById("title").textContent = experiments[exp].title;
    document.getElementById("aim").textContent = experiments[exp].aim;
    document.getElementById("apparatus").textContent = experiments[exp].apparatus;
    document.getElementById("theory").textContent = experiments[exp].theory;
    document.getElementById("result").textContent = experiments[exp].result;

    const list = document.getElementById("procedure");
    experiments[exp].procedure.forEach(step => {
        const li = document.createElement("li");
        li.textContent = step;
        list.appendChild(li);
    });
    function startExperiment() {
    alert("Virtual Experiment Started!\n\nThis is a prototype for the Virtual Science Lab.");
}
}