document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM loaded, initializing pizza builder");
    
    // State management
    const state = {
        toppings: {}, // Object with topping types and their quantities
        sauce: 'tomato',
        isBaking: false,
        isBaked: false,
        isDelivering: false,
        basePrice: 5.00,
        toppingPrice: 1.50,
        extraPrice: 0.75
    };
    
    // Initialize toppings
    const toppingTypes = ['cheese', 'pepperoni', 'mushrooms', 'onions', 'peppers', 'olives'];
    toppingTypes.forEach(type => {
        state.toppings[type] = 0;
    });
    
    // Sauce colors (realistic food colors)
    const sauceColors = {
        tomato: '#e74c3c',
        white: '#f8f9fa',
        bbq: '#8b4513'
    };
    
    // DOM elements
    const pizzaContainer = document.getElementById('pizza-container');
    const pizzaSvg = document.getElementById('pizza-svg');
    const ovenContainer = document.getElementById('oven-container');
    const ovenSvg = document.getElementById('oven-svg');
    const deliveryContainer = document.getElementById('delivery-container');
    const deliveryStage = document.getElementById('delivery-stage');
    const deliveryText = document.getElementById('delivery-text');
    const priceDisplay = document.getElementById('price-display');
    const bakeBtn = document.getElementById('bake-btn');
    const deliverBtn = document.getElementById('deliver-btn');
    const sauceOptions = document.querySelectorAll('.sauce-option');
    const toppingOptions = document.querySelectorAll('.topping-option');
    
    // Debug: Check if elements are found
    console.log("Pizza SVG element:", pizzaSvg);
    console.log("Pizza container:", pizzaContainer);
    
    // Generate random imperfection
    function randomImperfection(baseValue, variance) {
        return baseValue + (Math.random() - 0.5) * variance;
    }
    
    // Helper function to vary color slightly
    function varyColor(baseColor, variance) {
        // Convert hex to RGB
        let r = parseInt(baseColor.slice(1, 3), 16);
        let g = parseInt(baseColor.slice(3, 5), 16);
        let b = parseInt(baseColor.slice(5, 7), 16);
        
        // Apply variance
        r = Math.max(0, Math.min(255, r + Math.floor((Math.random() - 0.5) * variance)));
        g = Math.max(0, Math.min(255, g + Math.floor((Math.random() - 0.5) * variance)));
        b = Math.max(0, Math.min(255, b + Math.floor((Math.random() - 0.5) * variance)));
        
        // Convert back to hex
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }
    
    // Generate random position within pizza boundaries
    function getRandomPositionInPizza() {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 70; // Keep well within pizza radius
        const x = 125 + Math.cos(angle) * distance;
        const y = 125 + Math.sin(angle) * distance;
        return { x, y };
    }
    
    // Calculate total price
    function calculatePrice() {
        let totalPrice = state.basePrice;
        
        // Add price for each topping type
        Object.entries(state.toppings).forEach(([topping, count]) => {
            if (count > 0) {
                // Base price for the first portion
                totalPrice += state.toppingPrice;
                
                // Extra price for additional portions
                if (count > 1) {
                    totalPrice += (count - 1) * state.extraPrice;
                }
            }
        });
        
        return totalPrice.toFixed(2);
    }
    
    // Update price display
    function updatePrice() {
        priceDisplay.textContent = `$${calculatePrice()}`;
    }
    
    // Clear SVG element
    function clearSvg(svgElement) {
        while (svgElement.firstChild) {
            svgElement.removeChild(svgElement.firstChild);
        }
    }
    
    // Create SVG element
    function createSvgElement(tag, attributes) {
        const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const [key, value] of Object.entries(attributes)) {
            element.setAttribute(key, value);
        }
        return element;
    }
    
    // Draw pizza
    function drawPizza(svgElement, isBaked = false) {
        console.log("Drawing pizza, isBaked:", isBaked);
        clearSvg(svgElement);
        
        // Realistic pizza dough colors with variations
        const baseColor = isBaked ? "#d4a574" : "#f5d3a3";
        
        // Create imperfect pizza base using a circle with slight variations
        const pizzaBase = createSvgElement('circle', {
            cx: 125,
            cy: 125,
            r: 100, // Fixed size for consistency
            fill: baseColor,
            stroke: isBaked ? "#a0522d" : "#c19660",
            'stroke-width': 2
        });
        svgElement.appendChild(pizzaBase);
        
        console.log("Added pizza base");
        
        // Create imperfect sauce layer
        const sauceLayer = createSvgElement('circle', {
            cx: 125,
            cy: 125,
            r: 90, // Fixed size for consistency
            fill: sauceColors[state.sauce],
            opacity: 0.7
        });
        svgElement.appendChild(sauceLayer);
        
        console.log("Added sauce layer");
        
        // Add some subtle sauce drips (only for tomato and bbq sauce)
        if (state.sauce === 'tomato' || state.sauce === 'bbq') {
            for (let i = 0; i < 2; i++) {
                // Position drips near the edge of the pizza
                const angle = (i / 2) * Math.PI * 2 + Math.random() * 0.5;
                const distance = 75;
                const dripX = 125 + Math.cos(angle) * distance;
                const dripY = 125 + Math.sin(angle) * distance;
                
                const sauceDrip = createSvgElement('ellipse', {
                    cx: dripX,
                    cy: dripY,
                    rx: 4,
                    ry: 8,
                    fill: sauceColors[state.sauce],
                    opacity: 0.3
                });
                svgElement.appendChild(sauceDrip);
            }
        }
        
        // Add toppings
        Object.entries(state.toppings).forEach(([topping, count]) => {
            if (count > 0) {
                console.log(`Adding ${count} portions of ${topping}`);
                addTopping(svgElement, topping, count, isBaked);
            }
        });
        
        // Add grill marks and burnt spots when baked
        if (isBaked) {
            // Grill marks
            const grillMarks = createSvgElement('g', { opacity: 0.5, id: 'grill-marks' });
            
            const grillPaths = [
                `M80,100 Q90,95 100,100`,
                `M120,80 Q130,75 140,80`,
                `M150,120 Q160,115 170,120`,
                `M100,150 Q110,145 120,150`,
                `M130,170 Q140,165 150,170`,
                `M70,130 Q80,125 90,130`
            ];
            
            grillPaths.forEach(pathData => {
                const path = createSvgElement('path', {
                    d: pathData,
                    stroke: '#a0522d',
                    'stroke-width': 2,
                    fill: 'none'
                });
                grillMarks.appendChild(path);
            });
            
            svgElement.appendChild(grillMarks);
            
            // Burnt spots
            const burntSpots = createSvgElement('g', { opacity: 0.6, id: 'burnt-spots' });
            
            const burntPositions = [
                { cx: 100, cy: 100, r: 5 },
                { cx: 150, cy: 130, r: 4 },
                { cx: 80, cy: 140, r: 3.5 }
            ];
            
            burntPositions.forEach(pos => {
                const spot = createSvgElement('circle', {
                    cx: pos.cx,
                    cy: pos.cy,
                    r: pos.r,
                    fill: '#8b4513'
                });
                burntSpots.appendChild(spot);
            });
            
            svgElement.appendChild(burntSpots);
            
            // Steam effect
            const steam = createSvgElement('g', { id: 'steam' });
            
            const steamPaths = [
                `M100,80 Q95,70 100,60`,
                `M150,70 Q145,60 150,50`,
                `M125,75 Q120,65 125,55`,
                `M175,85 Q170,75 175,65`
            ];
            
            steamPaths.forEach((pathData, index) => {
                const path = createSvgElement('path', {
                    d: pathData,
                    fill: 'none',
                    stroke: '#ffffff',
                    'stroke-width': 2,
                    opacity: 0.7,
                    class: 'steam',
                    style: `animation-delay: ${index * 0.5}s`
                });
                steam.appendChild(path);
            });
            
            svgElement.appendChild(steam);
        }
        
        console.log("Finished drawing pizza");
    }
    
    // Add topping to SVG
    function addTopping(svgElement, toppingType, count, isBaked) {
        const toppingGroup = createSvgElement('g', { class: 'topping' });
        
        switch (toppingType) {
            case 'cheese':
                if (isBaked) {
                    // Melted cheese with imperfections
                    const cheesePatches = [
                        { cx: 125, cy: 125, rx: 85, ry: 75 },
                        { cx: 110, cy: 110, rx: 60, ry: 50 },
                        { cx: 140, cy: 140, rx: 55, ry: 45 },
                        { cx: 160, cy: 105, rx: 50, ry: 40 },
                        { cx: 95, cy: 145, rx: 45, ry: 35 },
                        { cx: 170, cy: 130, rx: 40, ry: 30 }
                    ];
                    
                    cheesePatches.forEach(patch => {
                        const cheese = createSvgElement('ellipse', {
                            cx: patch.cx,
                            cy: patch.cy,
                            rx: patch.rx,
                            ry: patch.ry,
                            fill: '#ffd700',
                            opacity: 0.8,
                            class: 'cheese-melt'
                        });
                        toppingGroup.appendChild(cheese);
                    });
                    
                    // Add some bubbles in the melted cheese
                    for (let i = 0; i < 5; i++) {
                        const bubbleX = 125 + (Math.random() - 0.5) * 120;
                        const bubbleY = 125 + (Math.random() - 0.5) * 120;
                        const bubbleSize = 3 + Math.random() * 2;
                        const bubble = createSvgElement('circle', {
                            cx: bubbleX,
                            cy: bubbleY,
                            r: bubbleSize,
                            fill: '#fff8e1',
                            opacity: 0.8
                        });
                        toppingGroup.appendChild(bubble);
                    }
                } else {
                    // Regular unmelted cheese circles with slight imperfections
                    const cheesePositions = [
                        { x: 100, y: 100, r: 8 },
                        { x: 140, y: 80, r: 10 },
                        { x: 180, y: 110, r: 7 },
                        { x: 120, y: 150, r: 9 },
                        { x: 160, y: 170, r: 8 },
                        { x: 90, y: 130, r: 11 },
                        { x: 200, y: 140, r: 7 },
                        { x: 70, y: 90, r: 9 }
                    ];
                    
                    // Base portion
                    cheesePositions.forEach(pos => {
                        const cheese = createSvgElement('circle', {
                            cx: pos.x,
                            cy: pos.y,
                            r: pos.r,
                            fill: '#f1c40f',
                            opacity: 0.9
                        });
                        toppingGroup.appendChild(cheese);
                    });
                    
                    // Extra portions (random positions)
                    if (count > 1) {
                        for (let i = 1; i < count; i++) {
                            const randomPos = getRandomPositionInPizza();
                            const cheese = createSvgElement('circle', {
                                cx: randomPos.x,
                                cy: randomPos.y,
                                r: 6, // Smaller size
                                fill: '#f1c40f',
                                opacity: 0.9
                            });
                            toppingGroup.appendChild(cheese);
                        }
                    }
                }
                break;
                
            case 'pepperoni':
                const pepperoniPositions = [
                    { x: 120, y: 90, r: 15 },
                    { x: 160, y: 120, r: 15 },
                    { x: 100, y: 140, r: 15 },
                    { x: 140, y: 160, r: 15 },
                    { x: 180, y: 90, r: 15 },
                    { x: 80, y: 110, r: 15 }
                ];
                
                // Base portion
                pepperoniPositions.forEach(pos => {
                    // Add slight imperfections to pepperoni shape
                    const pepperoni = createSvgElement('ellipse', {
                        cx: pos.x,
                        cy: pos.y,
                        rx: pos.r,
                        ry: pos.r,
                        fill: '#c0392b'
                    });
                    toppingGroup.appendChild(pepperoni);
                    
                    const spot1 = createSvgElement('circle', {
                        cx: pos.x - 2,
                        cy: pos.y - 2,
                        r: 2,
                        fill: '#8b0000',
                        opacity: 0.6
                    });
                    toppingGroup.appendChild(spot1);
                    
                    const spot2 = createSvgElement('circle', {
                        cx: pos.x + 3,
                        cy: pos.y + 1,
                        r: 1.5,
                        fill: '#8b0000',
                        opacity: 0.5
                    });
                    toppingGroup.appendChild(spot2);
                });
                
                // Extra portions (random positions)
                if (count > 1) {
                    for (let i = 1; i < count; i++) {
                        const randomPos = getRandomPositionInPizza();
                        
                        const pepperoni = createSvgElement('ellipse', {
                            cx: randomPos.x,
                            cy: randomPos.y,
                            rx: 12, // Smaller size
                            ry: 12,
                            fill: '#c0392b'
                        });
                        toppingGroup.appendChild(pepperoni);
                        
                        const spot1 = createSvgElement('circle', {
                            cx: randomPos.x - 2,
                            cy: randomPos.y - 2,
                            r: 2,
                            fill: '#8b0000',
                            opacity: 0.6
                        });
                        toppingGroup.appendChild(spot1);
                    }
                }
                break;
                
            case 'mushrooms':
                const mushroomPositions = [
                    { x: 110, y: 100, rx: 12, ry: 8 },
                    { x: 150, y: 130, rx: 10, ry: 7 },
                    { x: 180, y: 110, rx: 11, ry: 7 },
                    { x: 90, y: 140, rx: 10, ry: 6 }
                ];
                
                // Base portion
                mushroomPositions.forEach(pos => {
                    const stemHeight = 10;
                    
                    const cap = createSvgElement('ellipse', {
                        cx: pos.x,
                        cy: pos.y,
                        rx: pos.rx,
                        ry: pos.ry,
                        fill: '#d9c5a9'
                    });
                    toppingGroup.appendChild(cap);
                    
                    const stem = createSvgElement('rect', {
                        x: pos.x - 2,
                        y: pos.y,
                        width: 4,
                        height: stemHeight,
                        fill: '#c19a6b'
                    });
                    toppingGroup.appendChild(stem);
                    
                    const spot = createSvgElement('circle', {
                        cx: pos.x - 3,
                        cy: pos.y - 2,
                        r: 2,
                        fill: '#a0826d',
                        opacity: 0.7
                    });
                    toppingGroup.appendChild(spot);
                });
                
                // Extra portions (random positions)
                if (count > 1) {
                    for (let i = 1; i < count; i++) {
                        const randomPos = getRandomPositionInPizza();
                        const stemHeight = 10;
                        
                        const cap = createSvgElement('ellipse', {
                            cx: randomPos.x,
                            cy: randomPos.y,
                            rx: 9, // Smaller size
                            ry: 6,
                            fill: '#d9c5a9'
                        });
                        toppingGroup.appendChild(cap);
                        
                        const stem = createSvgElement('rect', {
                            x: randomPos.x - 2,
                            y: randomPos.y,
                            width: 4,
                            height: stemHeight,
                            fill: '#c19a6b'
                        });
                        toppingGroup.appendChild(stem);
                    }
                }
                break;
                
            case 'onions':
                const onionPositions = [
                    { x: 120, y: 100, r: 12 },
                    { x: 160, y: 130, r: 10 },
                    { x: 100, y: 140, r: 11 },
                    { x: 180, y: 110, r: 9 },
                    { x: 140, y: 160, r: 10 },
                    { x: 90, y: 120, r: 11 }
                ];
                
                // Base portion
                onionPositions.forEach(pos => {
                    const strokeWidth = 2;
                    
                    const outerRing = createSvgElement('ellipse', {
                        cx: pos.x,
                        cy: pos.y,
                        rx: pos.r,
                        ry: pos.r * 0.8,
                        fill: 'none',
                        stroke: '#e0e0e0',
                        'stroke-width': strokeWidth
                    });
                    toppingGroup.appendChild(outerRing);
                    
                    const innerRing = createSvgElement('ellipse', {
                        cx: pos.x,
                        cy: pos.y,
                        rx: pos.r * 0.6,
                        ry: pos.r * 0.5,
                        fill: 'none',
                        stroke: '#f5f5f5',
                        'stroke-width': strokeWidth * 0.7
                    });
                    toppingGroup.appendChild(innerRing);
                });
                
                // Extra portions (random positions)
                if (count > 1) {
                    for (let i = 1; i < count; i++) {
                        const randomPos = getRandomPositionInPizza();
                        const strokeWidth = 2;
                        const outerRx = 9;
                        const outerRy = 7;
                        
                        const outerRing = createSvgElement('ellipse', {
                            cx: randomPos.x,
                            cy: randomPos.y,
                            rx: outerRx,
                            ry: outerRy,
                            fill: 'none',
                            stroke: '#e0e0e0',
                            'stroke-width': strokeWidth
                        });
                        toppingGroup.appendChild(outerRing);
                        
                        const innerRing = createSvgElement('ellipse', {
                            cx: randomPos.x,
                            cy: randomPos.y,
                            rx: outerRx * 0.6,
                            ry: outerRy * 0.5,
                            fill: 'none',
                            stroke: '#f5f5f5',
                            'stroke-width': strokeWidth * 0.7
                        });
                        toppingGroup.appendChild(innerRing);
                    }
                }
                break;
                
            case 'peppers':
                const pepperPositions = [
                    { x: 110, y: 100 },
                    { x: 150, y: 130 },
                    { x: 100, y: 140 },
                    { x: 180, y: 110 },
                    { x: 140, y: 160 },
                    { x: 90, y: 120 }
                ];
                
                // Base portion
                pepperPositions.forEach(pos => {
                    const curveAmount = 5;
                    const color = Math.random() > 0.5 ? '#2ecc71' : '#27ae60';
                    
                    const pathData = `M${pos.x},${pos.y} Q${pos.x + curveAmount},${pos.y - 10} ${pos.x + curveAmount * 2},${pos.y} Q${pos.x + curveAmount},${pos.y + 10} ${pos.x},${pos.y}`;
                    
                    const pepper = createSvgElement('path', {
                        d: pathData,
                        fill: color,
                        opacity: 0.9
                    });
                    toppingGroup.appendChild(pepper);
                    
                    const line = createSvgElement('line', {
                        x1: pos.x,
                        y1: pos.y,
                        x2: pos.x + curveAmount * 2,
                        y2: pos.y,
                        stroke: '#229954',
                        'stroke-width': 1,
                        opacity: 0.5
                    });
                    toppingGroup.appendChild(line);
                });
                
                // Extra portions (random positions)
                if (count > 1) {
                    for (let i = 1; i < count; i++) {
                        const randomPos = getRandomPositionInPizza();
                        const curveAmount = 5;
                        const color = Math.random() > 0.5 ? '#2ecc71' : '#27ae60';
                        
                        const pathData = `M${randomPos.x},${randomPos.y} Q${randomPos.x + curveAmount},${randomPos.y - 10} ${randomPos.x + curveAmount * 2},${randomPos.y} Q${randomPos.x + curveAmount},${randomPos.y + 10} ${randomPos.x},${randomPos.y}`;
                        
                        const pepper = createSvgElement('path', {
                            d: pathData,
                            fill: color,
                            opacity: 0.9
                        });
                        toppingGroup.appendChild(pepper);
                        
                        const line = createSvgElement('line', {
                            x1: randomPos.x,
                            y1: randomPos.y,
                            x2: randomPos.x + curveAmount * 2,
                            y2: randomPos.y,
                            stroke: '#229954',
                            'stroke-width': 1,
                            opacity: 0.5
                        });
                        toppingGroup.appendChild(line);
                    }
                }
                break;
                
            case 'olives':
                const olivePositions = [
                    { x: 120, y: 100 },
                    { x: 160, y: 130 },
                    { x: 100, y: 140 },
                    { x: 180, y: 110 },
                    { x: 140, y: 160 },
                    { x: 90, y: 120 }
                ];
                
                // Base portion
                olivePositions.forEach(pos => {
                    const oliveSize = 6;
                    
                    const olive = createSvgElement('ellipse', {
                        cx: pos.x,
                        cy: pos.y,
                        rx: oliveSize,
                        ry: oliveSize,
                        fill: '#2c3e50'
                    });
                    toppingGroup.appendChild(olive);
                    
                    const pit = createSvgElement('circle', {
                        cx: pos.x + 2,
                        cy: pos.y - 2,
                        r: 2,
                        fill: '#34495e'
                    });
                    toppingGroup.appendChild(pit);
                });
                
                // Extra portions (random positions)
                if (count > 1) {
                    for (let i = 1; i < count; i++) {
                        const randomPos = getRandomPositionInPizza();
                        const oliveSize = 5; // Smaller size
                        
                        const olive = createSvgElement('ellipse', {
                            cx: randomPos.x,
                            cy: randomPos.y,
                            rx: oliveSize,
                            ry: oliveSize,
                            fill: '#2c3e50'
                        });
                        toppingGroup.appendChild(olive);
                        
                        const pit = createSvgElement('circle', {
                            cx: randomPos.x + 2,
                            cy: randomPos.y - 2,
                            r: 1.5,
                            fill: '#34495e'
                        });
                        toppingGroup.appendChild(pit);
                    }
                }
                break;
        }
        
        svgElement.appendChild(toppingGroup);
    }
    
    // Update pizza display
    function updatePizza() {
        console.log("Updating pizza display");
        drawPizza(pizzaSvg, state.isBaked);
        
        // Animate toppings
        setTimeout(() => {
            const toppings = pizzaSvg.querySelectorAll('.topping');
            console.log("Found toppings:", toppings.length);
            toppings.forEach(topping => {
                topping.classList.add('active');
            });
            
            // Animate melted cheese if pizza is baked and has cheese
            if (state.isBaked && state.toppings.cheese > 0) {
                const cheeseElements = pizzaSvg.querySelectorAll('.cheese-melt');
                cheeseElements.forEach((cheese, index) => {
                    cheese.style.animationDelay = `${index * 0.1}s`;
                });
            }
        }, 10);
        
        // Update bake button state
        const hasToppings = Object.values(state.toppings).some(count => count > 0);
        bakeBtn.disabled = !hasToppings || state.isBaked;
        if (state.isBaked) {
            bakeBtn.textContent = 'Pizza Baked!';
        } else {
            bakeBtn.textContent = 'Bake Pizza';
        }
        
        // Update price
        updatePrice();
    }
    
    // Update topping button state
    function updateToppingButton(toppingType) {
        const option = document.querySelector(`[data-topping="${toppingType}"]`);
        const extraBtn = option.querySelector('.extra-btn');
        const count = state.toppings[toppingType];
        
        if (count > 0) {
            option.classList.remove('border-purple-200', 'bg-purple-50');
            option.classList.add('bg-pink-100', 'border-pink-400');
            extraBtn.classList.remove('hidden');
            
            // Always enable the extra button and show current count
            extraBtn.disabled = false;
            extraBtn.textContent = count > 1 ? `Add Extra (${count})` : 'Add Extra';
        } else {
            option.classList.remove('bg-pink-100', 'border-pink-400');
            option.classList.add('border-purple-200', 'bg-purple-50');
            extraBtn.classList.add('hidden');
        }
    }
    
    // Handle sauce selection
    sauceOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Remove active state from all options
            sauceOptions.forEach(opt => {
                opt.classList.remove('border-pink-400', 'shadow-md', 'bg-pink-50');
                opt.classList.add('border-purple-200', 'bg-purple-50');
            });
            
            // Add active state to selected option
            option.classList.remove('border-purple-200', 'bg-purple-50');
            option.classList.add('border-pink-400', 'shadow-md', 'bg-pink-50');
            
            // Update state
            state.sauce = option.dataset.sauce;
            updatePizza();
        });
    });
    
    // Handle topping selection
    toppingOptions.forEach(option => {
        const toppingType = option.dataset.topping;
        const extraBtn = option.querySelector('.extra-btn');
        
        // Main topping button (toggle on/off)
        option.addEventListener('click', (e) => {
            // Don't trigger if the extra button was clicked
            if (e.target === extraBtn) return;
            
            const count = state.toppings[toppingType];
            
            if (count === 0) {
                // Add topping
                state.toppings[toppingType] = 1;
            } else {
                // Remove topping completely
                state.toppings[toppingType] = 0;
            }
            
            updateToppingButton(toppingType);
            updatePizza();
        });
        
        // Extra button (add more of the same topping)
        extraBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            
            // Always allow adding more extras
            state.toppings[toppingType]++;
            updateToppingButton(toppingType);
            updatePizza();
        });
    });
    
    // Bake pizza
    bakeBtn.addEventListener('click', () => {
        const hasToppings = Object.values(state.toppings).some(count => count > 0);
        if (hasToppings && !state.isBaking) {
            state.isBaking = true;
            
            // Hide pizza, show oven
            pizzaContainer.classList.add('hidden');
            ovenContainer.classList.remove('hidden');
            
            // Draw pizza in oven
            drawPizza(ovenSvg, false);
            
            // Animate pizza entering oven
            ovenSvg.style.transform = 'translateX(-300px)';
            
            setTimeout(() => {
                ovenSvg.style.transition = 'transform 0.5s ease-out';
                ovenSvg.style.transform = 'translateX(0)';
            }, 100);
            
            // Create bubbling effect
            setTimeout(() => {
                for (let i = 0; i < 15; i++) {
                    const bubble = createSvgElement('circle', {
                        cx: Math.random() * 200 + 25,
                        cy: Math.random() * 200 + 25,
                        r: Math.random() * 5 + 3,
                        fill: '#ffffff',
                        'fill-opacity': 0.7,
                        class: 'bubble'
                    });
                    bubble.style.animationDelay = `${Math.random() * 2}s`;
                    ovenSvg.appendChild(bubble);
                }
            }, 600);
            
            // Complete baking after 3 seconds
            setTimeout(() => {
                state.isBaking = false;
                state.isBaked = true;
                
                // Hide oven, show pizza
                ovenContainer.classList.add('hidden');
                pizzaContainer.classList.remove('hidden');
                
                // Show deliver button
                deliverBtn.classList.remove('hidden');
                
                updatePizza();
            }, 3000);
        }
    });
    
    // Deliver pizza
    deliverBtn.addEventListener('click', () => {
        state.isDelivering = true;
        
        // Hide pizza, show delivery
        pizzaContainer.classList.add('hidden');
        deliveryContainer.classList.remove('hidden');
        
        // Stage 1: Boxing
        deliveryStage.innerHTML = `
            <div class="relative w-64 h-64 flex items-center justify-center">
                <div class="pizza-box">
                    <div class="pizza-box-inner">
                        <span class="text-white font-bold text-lg">PIZZA</span>
                    </div>
                </div>
                <div class="absolute">
                    <svg viewBox="0 0 250 250" width="160" height="160" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="125" cy="125" r="100" fill="#d4a574" stroke="#a0522d" stroke-width="2" />
                    </svg>
                </div>
            </div>
        `;
        
        // Animate pizza into box
        setTimeout(() => {
            const pizza = deliveryStage.querySelector('svg');
            pizza.style.transition = 'transform 0.5s ease-in, opacity 0.5s ease-in';
            pizza.style.transform = 'translateY(-100px)';
            pizza.style.opacity = '0';
        }, 500);
        
        // Stage 2: Loading
        setTimeout(() => {
            deliveryText.textContent = 'Loading delivery van...';
            deliveryStage.innerHTML = `
                <div class="relative w-64 h-64 flex items-center justify-center">
                    <div class="pizza-box">
                        <div class="pizza-box-inner">
                            <span class="text-white font-bold text-lg">PIZZA</span>
                        </div>
                    </div>
                    <div class="absolute bottom-0" style="transform: translateX(-200px);">
                        <svg viewBox="0 0 200 100" width="128" height="64" xmlns="http://www.w3.org/2000/svg">
                            <rect x="20" y="30" width="120" height="50" fill="#f8bbd0" stroke="#f48fb1" stroke-width="2" rx="5" />
                            <rect x="140" y="40" width="40" height="40" fill="#f8bbd0" stroke="#f48fb1" stroke-width="2" rx="5" />
                            <circle cx="50" cy="80" r="10" fill="#ce93d8" />
                            <circle cx="130" cy="80" r="10" fill="#ce93d8" />
                            <rect x="150" y="45" width="25" height="15" fill="#bbdefb" stroke="#90caf9" stroke-width="1" rx="2" />
                            <circle cx="80" cy="55" r="15" fill="#ff8a95" />
                            <text x="80" y="60" text-anchor="middle" fill="white" font-size="10" font-weight="bold">PIZZA</text>
                        </svg>
                    </div>
                </div>
            `;
            
            // Animate van in
            const van = deliveryStage.querySelector('svg');
            van.style.transition = 'transform 1s ease-out';
            van.style.transform = 'translateX(0)';
        }, 1500);
        
        // Stage 3: Driving
        setTimeout(() => {
            deliveryText.textContent = 'Pizza is on its way!';
            deliveryStage.innerHTML = `
                <div class="relative w-full h-32 flex items-center justify-center overflow-hidden">
                    <div class="road"></div>
                    <div class="road-line"></div>
                    <div class="absolute bottom-8 drive">
                        <svg viewBox="0 0 200 100" width="128" height="64" xmlns="http://www.w3.org/2000/svg">
                            <rect x="20" y="30" width="120" height="50" fill="#f8bbd0" stroke="#f48fb1" stroke-width="2" rx="5" />
                            <rect x="140" y="40" width="40" height="40" fill="#f8bbd0" stroke="#f48fb1" stroke-width="2" rx="5" />
                            <circle cx="50" cy="80" r="10" fill="#ce93d8" />
                            <circle cx="130" cy="80" r="10" fill="#ce93d8" />
                            <rect x="150" y="45" width="25" height="15" fill="#bbdefb" stroke="#90caf9" stroke-width="1" rx="2" />
                            <circle cx="80" cy="55" r="15" fill="#ff8a95" />
                            <text x="80" y="60" text-anchor="middle" fill="white" font-size="10" font-weight="bold">PIZZA</text>
                        </svg>
                        <!-- Steam trail behind van -->
                        <div class="absolute -left-4 bottom-4 w-6 h-6 rounded-full bg-white bg-opacity-70 van-steam" style="animation-delay: 0s;"></div>
                        <div class="absolute -left-8 bottom-2 w-5 h-5 rounded-full bg-white bg-opacity-60 van-steam" style="animation-delay: 0.3s;"></div>
                        <div class="absolute -left-12 bottom-0 w-4 h-4 rounded-full bg-white bg-opacity-50 van-steam" style="animation-delay: 0.6s;"></div>
                        <div class="absolute -left-16 bottom-1 w-3 h-3 rounded-full bg-white bg-opacity-40 van-steam" style="animation-delay: 0.9s;"></div>
                        <div class="absolute -left-4 bottom-0 w-8 h-4 dust">
                            <div class="w-full h-full bg-purple-300 rounded-full"></div>
                        </div>
                    </div>
                </div>
            `;
        }, 3000);
        
        // Complete delivery
        setTimeout(() => {
            state.isDelivering = false;
            state.isBaked = false;
            
            // Reset toppings
            Object.keys(state.toppings).forEach(topping => {
                state.toppings[topping] = 0;
                updateToppingButton(topping);
            });
            
            // Hide delivery, show pizza
            deliveryContainer.classList.add('hidden');
            pizzaContainer.classList.remove('hidden');
            
            // Hide deliver button
            deliverBtn.classList.add('hidden');
            
            updatePizza();
        }, 5000);
    });
    
    // Initial render
    updatePizza();
});