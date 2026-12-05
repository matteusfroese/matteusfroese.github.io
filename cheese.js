let allCheeses = [];

const textureGroups = [
    {
        name: "Creamy and smooth",
        characteristics: ["creamy", "smooth", "buttery", "spreadable"]
    },
    {
        name: "Firm and dense",
        characteristics: ["firm", "semi-firm", "dense", "compact", "close"]
    },
    {
        name: "Crumbly and flaky",
        characteristics: ["crumbly", "flaky", "brittle", "grainy"]
    },
    {
        name: "Soft and gooey",
        characteristics: ["soft", "runny", "gooey", "supple", "open", "oily", "sticky"]
    },
    {
        name: "Springy and fluffy",
        characteristics: ["elastic", "springy", "chewy", "stringy", "fluffy"]
    },
    {
        name: "Dry and crystalline",
        characteristics: ["dry", "crystalline", "chalky"]
    }
];



const flavourGroups = [
    {
        name: "Mild and mellow",
        characteristics: ["mild", "mellow", "subtle"]
    },
    {
        name: "Creamy and buttery",
        characteristics: ["creamy", "buttery", "smooth", "milky"]
    },
    {
        name: "Fruity",
        characteristics: ["fruity", "fruit", "citrusy", "lemony"]
    },
    {
        name: "Sweet",
        characteristics: ["sweet", "caramel", "butterscotch", "burnt caramel"]
    },
    {
        name: "Nutty and woody",
        characteristics: ["nutty", "woody"]
    },
    {
        name: "Earthy and mushroomy",
        characteristics: ["earthy", "mushroomy"]
    },
    {
        name: "Tangy and acidic",
        characteristics: ["tangy", "acidic", "sour", "tart"]
    },
    {
        name: "Salty and savoury",
        characteristics: ["salty", "savoury"]
    },
    {
        name: "Umami and meaty",
        characteristics: ["umami", "meaty"]
    },
    {
        name: "Strong and pungent",
        characteristics: ["strong", "pungent", "sharp", "full-flavoured", "piquant"]
    },
    {
        name: "Herbal and garlicky",
        characteristics: ["herbaceous", "garlicky"]
    },
    {
        name: "Grassy and floral",
        characteristics: ["grassy", "floral"]
    },
    {
        name: "Smoky and toasted",
        characteristics: ["smokey", "smoky", "toasted", "burnt"]
    },
    {
        name: "Spicy",
        characteristics: ["spicy"]
    },
    {
        name: "Bitter",
        characteristics: ["bitter"]
    }
];



function createRatingQuestions(containerId, questionName, groups) {

    // Find the HTML container where questions will appear
    const container = document.getElementById(containerId);

    // Our five possible ratings
    const ratings = [
        { label: "Hate", value: -2 },
        { label: "Dislike", value: -1 },
        { label: "Neutral", value: 0 },
        { label: "Like", value: 1 },
        { label: "Love", value: 2 }
    ];

    // Go through every group
    groups.forEach(function(group) {

        // Create a section for this question
        const question = document.createElement("div");

        // Add the question heading
        const heading = document.createElement("h3");
        heading.textContent = group.name;

        question.appendChild(heading);

        // Add the characteristics underneath
        const description = document.createElement("p");
        description.textContent = group.characteristics.join(", ");

        question.appendChild(description);

        // Create a container for the five rating options
        const options = document.createElement("div");

        options.className = "rating-options";

        // Create each of the five rating options
        ratings.forEach(function(rating) {

            const label = document.createElement("label");

            const input = document.createElement("input");

            input.type = "radio";

            input.name = questionName + "_" +
                group.name.toLowerCase().replaceAll(" ", "-");

            input.value = rating.value;
            
            input.checked = rating.value === 0;

            label.appendChild(input);

            label.appendChild(
                document.createTextNode(" " + rating.label)
            );

            options.appendChild(label);

        });

        question.appendChild(options);

        // Add the completed question to the page
        container.appendChild(question);

    });

}
// Generate all texture questions
createRatingQuestions(
    "texture-questions",
    "texture",
    textureGroups
);

// Generate all flavour questions
createRatingQuestions(
    "flavour-questions",
    "flavour",
    flavourGroups
);


function getRatings(groups, prefix) {
    const ratings = {};

    groups.forEach(group => {
        const inputName = prefix + "_" +
            group.name.toLowerCase().replaceAll(" ", "-");

        const selected = document.querySelector(
            `input[name="${inputName}"]:checked`
        );

        if (selected) {
            ratings[group.name] = Number(selected.value);
        }
    });

    return ratings;
}


function getFormPreferences() {
    const form = document.querySelector("#cheese");
    const formData = new FormData(form);

    return {
        milk: formData.getAll("milk"),
        cheeseType: formData.getAll("cheeseType"),
        rind: formData.getAll("rind"),
        textureRatings: getRatings(textureGroups, "texture"),
        flavourRatings: getRatings(flavourGroups, "flavour")
    };
}


async function loadCheeses() {
    const response = await fetch("cheeses.csv");

    if (!response.ok) {
        throw new Error("Could not load the cheese data.");
    }

    const csvText = await response.text();

    const results = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true
    });

    allCheeses = results.data;

    console.log("Number of cheeses loaded:", allCheeses.length);
    console.log("First cheese:", allCheeses[0]);
}

loadCheeses().catch(error => {
    console.error("Error loading cheese data:", error);
});

function getRindCategory(rindValue) {
    const rind = (rindValue || "").toLowerCase().trim();

    // No rind
    if (!rind || rind === "rindless") {
        return "no-rind";
    }

    // Bloomy rind
    if (rind.includes("bloomy") || rind.includes("mold ripened")) {
        return "bloomy";
    }

    // Washed rind
    if (rind.includes("washed")) {
        return "washed";
    }

    // All other named rind types
    return "artificial";
}


function filterCheeses(preferences) {
    return allCheeses.filter(cheese => {

        // Milk preference
        if (preferences.milk.length > 0) {
            const milk = (cheese.milk || "").toLowerCase();

            const matchesMilk = preferences.milk.some(
                selected => milk.includes(selected.toLowerCase())
            );

            if (!matchesMilk) return false;
        }

        // Cheese type preference
        if (preferences.cheeseType.length > 0) {
            const type = (cheese.type || "").toLowerCase();

            const matchesType = preferences.cheeseType.some(
                selected => type.includes(selected.toLowerCase())
            );

            if (!matchesType) return false;
        }

        // Rind preference
        if (preferences.rind.length > 0) {
            const rindCategory = getRindCategory(cheese.rind);

            if (!preferences.rind.includes(rindCategory)) {
                return false;
    }
}
        return true;
    });
}



function calculatePreferenceScore(cheese, groups, ratings, fieldName) {
    let totalScore = 0;
    let matchedGroups = 0;

    // Get the cheese's characteristics from the CSV
    const characteristics = (cheese[fieldName] || "")
        .toLowerCase()
        .split(",")
        .map(item => item.trim());

    // Check each preference group
    groups.forEach(group => {
        const rating = ratings[group.name];

        // Skip groups the visitor hasn't rated
        if (rating === undefined) return;

        // Check whether the cheese matches this group
        const matches = group.characteristics.some(characteristic =>
            characteristics.includes(characteristic.toLowerCase())
        );

        // Count this group only once
        if (matches) {
            totalScore += rating;
            matchedGroups++;
        }
    });

    // No matching rated groups means a score of zero
    if (matchedGroups === 0) {
        return 0;
    }

    // Normalize the score to a range of -1 to +1
    const maxPossibleScore = matchedGroups * 2;

    return totalScore / maxPossibleScore;
}


function calculateCheeseScore(cheese, preferences) {
    const textureScore = calculatePreferenceScore(
        cheese,
        textureGroups,
        preferences.textureRatings,
        "texture"
    );

    const flavourScore = calculatePreferenceScore(
        cheese,
        flavourGroups,
        preferences.flavourRatings,
        "flavor"
    );

    const overallScore = (textureScore + flavourScore) / 2;

    return {
        textureScore,
        flavourScore,
        overallScore
    };
}



function getCheeseRecommendations(preferences) {

    // First, apply the required filters
    const filteredCheeses = filterCheeses(preferences);

    // Calculate scores for the remaining cheeses
    const scoredCheeses = filteredCheeses.map(cheese => {
        const scores = calculateCheeseScore(cheese, preferences);

        return {
            ...cheese,
            ...scores
        };
    });

    // Sort from highest score to lowest score
    scoredCheeses.sort((a, b) =>
        b.overallScore - a.overallScore
    );

    return scoredCheeses;
}

const myPreferences = {
    milk: [],
    cheeseType: [],
    rind: [],

    textureRatings: {
        "Creamy and smooth": 0,
        "Firm and dense": 0,
        "Crumbly and flaky": 0,
        "Soft and gooey": 0,
        "Springy and fluffy": 0,
        "Dry and crystalline": 0
    },

    flavourRatings: {
        "Mild and mellow": 0,
        "Creamy and buttery": 0,
        "Fruity": 0,
        "Sweet": 0,
        "Nutty and woody": 0,
        "Earthy and mushroomy": 0,
        "Tangy and acidic": 0,
        "Salty and savoury": 0,
        "Umami and meaty": 0,
        "Strong and pungent": 0,
        "Herbal and garlicky": 0,
        "Grassy and floral": 0,
        "Smoky and toasted": 0,
        "Spicy": 0,
        "Bitter": 0
    }
};

const checkboxOptions = {
    milk: ["cow", "goat", "sheep", "water buffalo"],
    cheeseType: [
        "Soft", "Semi-soft", "Semi-firm", "Firm",
        "Semi-hard", "Hard", "Fresh", "Blue"
    ],
    rind: ["bloomy", "washed", "artificial", "no-rind"]
};

function calculateRatingDistance(myRatings, visitorRatings) {
    let distance = 0;

    Object.keys(myRatings).forEach(category => {
        distance += Math.abs(
            myRatings[category] - visitorRatings[category]
        );
    });

    return distance;
}


function calculateCheckboxDistance(myChoices, visitorChoices, allOptions) {
    let distance = 0;

    allOptions.forEach(option => {
        const ISelected = myChoices.includes(option);
        const visitorSelected = visitorChoices.includes(option);

        if (ISelected !== visitorSelected) {
            distance += 2;
        }
    });

    return distance;
}

function calculateTotalDistance(myPreferences, visitorPreferences) {
    const milkDistance = calculateCheckboxDistance(
        myPreferences.milk,
        visitorPreferences.milk,
        checkboxOptions.milk
    );

    const typeDistance = calculateCheckboxDistance(
        myPreferences.cheeseType,
        visitorPreferences.cheeseType,
        checkboxOptions.cheeseType
    );

    const rindDistance = calculateCheckboxDistance(
        myPreferences.rind,
        visitorPreferences.rind,
        checkboxOptions.rind
    );

    const textureDistance = calculateRatingDistance(
        myPreferences.textureRatings,
        visitorPreferences.textureRatings
    );

    const flavourDistance = calculateRatingDistance(
        myPreferences.flavourRatings,
        visitorPreferences.flavourRatings
    );

    return {
        milkDistance,
        typeDistance,
        rindDistance,
        textureDistance,
        flavourDistance,
        totalDistance:
            milkDistance +
            typeDistance +
            rindDistance +
            textureDistance +
            flavourDistance
    };
}


function displayRecommendations(recommendations) {
    const resultsContainer = document.querySelector("#results-list");

    // Clear any previous recommendations
    resultsContainer.innerHTML = "";

    // Show a message if no cheeses match
    if (recommendations.length === 0) {
        resultsContainer.textContent =
            "No cheeses matched your selected preferences. Try changing your filters.";
        return;
    }

    // Only display the top 10
    const minimumToShow = 10;
    const cutoffScore = recommendations[
        Math.min(minimumToShow, recommendations.length) - 1
    ]?.overallScore;

const topCheeses = recommendations.filter((cheese, index) => {
    return index < minimumToShow || cheese.overallScore === cutoffScore;
});

    topCheeses.forEach(cheese => {
        const cheeseCard = document.createElement("article");
        cheeseCard.classList.add("cheese-card");

        const name = document.createElement("h3");
        name.textContent = cheese.cheese || "Unnamed cheese";

       const details = document.createElement("p");
details.textContent =
    `Country: ${cheese.country || "Unknown"} - ` +
    `Region: ${cheese.region || "Unknown"} - ` +
    `Milk type: ${cheese.milk || "Unknown"}`;

const characteristics = document.createElement("p");
characteristics.textContent =
    `Texture: ${cheese.texture || "Not specified"} - ` +
    `Flavour: ${cheese.flavor || "Not specified"}`;

        const score = document.createElement("p");
        score.textContent =
            `Match score: ${Math.round((cheese.overallScore + 1) * 50)}%`;

        cheeseCard.appendChild(name);
        cheeseCard.appendChild(details);
        cheeseCard.appendChild(characteristics);
        cheeseCard.appendChild(score);

        // Add a link if the cheese has a URL
        if (cheese.url) {
            const link = document.createElement("a");
            link.href = cheese.url;
            link.textContent = "Link to Cheese.com";
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            cheeseCard.appendChild(link);
        }

        resultsContainer.appendChild(cheeseCard);
    });
}



const cheeseForm = document.querySelector("#cheese");

cheeseForm.addEventListener("submit", function(event) {
    event.preventDefault();
    if (allCheeses.length === 0) {
    alert("The cheese data is still loading. Please try again in a moment.");
    return;
}

    // Collect the visitor's preferences
    const preferences = getFormPreferences();

    // Generate the recommendations
    const recommendations = getCheeseRecommendations(preferences);
    const distance = calculateTotalDistance(
    myPreferences,
    preferences
);
document.querySelector("#preference-distance").textContent =
    `Your total distance from my preferences: ${distance.totalDistance}`;

    console.log("Collected preferences:", preferences);
    console.log("Texture ratings:", preferences.textureRatings);
    console.log("Flavour ratings:", preferences.flavourRatings);

    // Display the results
    displayRecommendations(recommendations);
});

