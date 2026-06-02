/* ==========================================================================
   Automotive Cockpit Designer Pro - Application Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- Application State ---
    const state = {
        // Screens and Speakers data in CM
        screens: [
            {
                id: 'rse-left',
                name: 'RSE Left',
                label: 'Rear Seat Left',
                width: 31.5,
                height: 18.4,
                depth: 1.1,
                x: -35.0,  // center x relative to dashboard center
                y: -20.0,  // center y relative to dashboard center
                orientation: 'landscape',
                type: 'display'
            },
            {
                id: 'rse-right',
                name: 'RSE Right',
                label: 'Rear Seat Right',
                width: 31.5,
                height: 18.4,
                depth: 1.1,
                x: 35.0,
                y: -20.0,
                orientation: 'landscape',
                type: 'display'
            },
            {
                id: 'cluster',
                name: 'Cluster',
                label: 'Instrument Cluster',
                width: 31.5,
                height: 13.0,
                depth: 1.8,
                x: -35.0,
                y: 10.0,
                orientation: 'landscape',
                type: 'display'
            },
            {
                id: 'ivi-display',
                name: 'IVI Centre Display',
                label: 'IVI Portrait Display',
                width: 18.4, // Width is smaller for portrait default
                height: 31.5, // Height is larger for portrait default
                depth: 1.1,
                x: 0.0,
                y: 10.0,
                orientation: 'portrait',
                type: 'display'
            },
            {
                id: 'passenger-display',
                name: 'Passenger Display',
                label: 'Passenger Display',
                width: 31.5,
                height: 13.0,
                depth: 1.8,
                x: 35.0,
                y: 10.0,
                orientation: 'landscape',
                type: 'display'
            },
            {
                id: 'spk-tl',
                name: 'Speaker Top-Left',
                label: 'Tweeter TL',
                width: 10.6,
                height: 10.6,
                depth: 2.0,
                x: -58.05,
                y: -36.5,
                type: 'speaker'
            },
            {
                id: 'spk-tr',
                name: 'Speaker Top-Right',
                label: 'Tweeter TR',
                width: 10.6,
                height: 10.6,
                depth: 2.0,
                x: 58.05,
                y: -36.5,
                type: 'speaker'
            },
            {
                id: 'spk-bl',
                name: 'Speaker Bottom-Left',
                label: 'Tweeter BL',
                width: 10.6,
                height: 10.6,
                depth: 2.0,
                x: -58.05,
                y: 33.05,
                type: 'speaker'
            },
            {
                id: 'spk-br',
                name: 'Speaker Bottom-Right',
                label: 'Tweeter BR',
                width: 10.6,
                height: 10.6,
                depth: 2.0,
                x: 58.05,
                y: 33.05,
                type: 'speaker'
            }
        ],
        activeScreenId: 'ivi-display', // default selected screen
        scale: 8.0,                    // 1 cm = 8 pixels
        zoom: 1.0,                     // zoom multiplier
        pan: { x: 0, y: 0 },
        isPanning: false,
        panStart: { x: 0, y: 0 },
        draggedScreen: null,
        dragOffset: { x: 0, y: 0 },
        dragStartPos: { x: 0, y: 0 },
        draggedBorder: null,
        platformPadding: 8.0,          // margins in CM
        paddingLeft: 8.0,
        paddingRight: 8.0,
        paddingTop: 8.0,
        paddingBottom: 8.0,
        gridSnapSize: 5.0,             // snap size in CM (0 means disabled)
        viewMode: '2d',                 // '2d' or '3d'
        showDimensions: true,           // Toggle dimension arrows visibility
        
        // 3D Scene rotation state
        rotation3d: { x: 45, z: -45 },
        isRotating3d: false,
        rotateStart3d: { x: 0, y: 0 }
    };

    // --- DOM Elements Cache ---
    const elements = {
        canvas: document.getElementById('cad-canvas'),
        transformGroup: document.getElementById('transform-group'),
        gridGroup: document.getElementById('grid-group'),
        screensGroup: document.getElementById('screens-group'),
        dimensionsGroup: document.getElementById('dimensions-group'),
        alignmentGuides: document.getElementById('alignment-guides-group'),
        
        // Platform DOM elements
        platformRect: document.getElementById('platform-rect'),
        platformOutline: document.getElementById('platform-outline'),
        anchorTL: document.getElementById('anchor-tl'),
        anchorTR: document.getElementById('anchor-tr'),
        anchorBL: document.getElementById('anchor-bl'),
        anchorBR: document.getElementById('anchor-br'),
        borderLeft: document.getElementById('border-left'),
        borderRight: document.getElementById('border-right'),
        borderTop: document.getElementById('border-top'),
        borderBottom: document.getElementById('border-bottom'),
        
        // Settings sidebar selectors
        screenSelector: document.getElementById('screen-selector'),
        selectedScreenName: document.getElementById('selected-screen-name'),
        
        // Sidebar inputs
        inputLength: document.getElementById('screen-length'),
        inputBreadth: document.getElementById('screen-breadth'),
        inputThickness: document.getElementById('screen-thickness'),
        inputOrientation: document.getElementById('screen-orientation'),
        sliderLength: document.getElementById('screen-length-slider'),
        
        inputPosX: document.getElementById('screen-pos-x'),
        inputPosY: document.getElementById('screen-pos-y'),
        sliderPosX: document.getElementById('screen-x-slider'),
        sliderPosY: document.getElementById('screen-y-slider'),
        
        inputPadding: document.getElementById('platform-padding'),
        selectGridSnap: document.getElementById('grid-size'),
        
        // Platform stats
        statW: document.getElementById('platform-w-stat'),
        statH: document.getElementById('platform-h-stat'),
        statArea: document.getElementById('platform-area-stat'),
        statCount: document.getElementById('screen-count-stat'),
        
        // Warnings
        overlapWarning: document.getElementById('overlap-warning'),
        
        // View modes & buttons
        view2dBtn: document.getElementById('view-2d-btn'),
        view3dBtn: document.getElementById('view-3d-btn'),
        threeDLayer: document.getElementById('three-d-layer'),
        scene3d: document.getElementById('scene-3d'),
        platform3dModel: document.getElementById('platform-3d-model'),
        
        // Header actions
        btnExportJson: document.getElementById('btn-export-json'),
        btnImportJsonTrigger: document.getElementById('btn-import-json-trigger'),
        btnImportJson: document.getElementById('btn-import-json'),
        btnExportSvg: document.getElementById('btn-export-svg'),
        btnExportJpeg: document.getElementById('btn-export-jpeg'),
        sidebarToggle: document.getElementById('sidebar-toggle'),
        appContainer: document.getElementById('app-container'),
        
        // Canvas utility buttons
        btnZoomIn: document.getElementById('zoom-in'),
        btnZoomOut: document.getElementById('zoom-out'),
        btnZoomReset: document.getElementById('zoom-reset'),
        scaleIndicator: document.getElementById('scale-indicator'),
        btnToggleDimensions: document.getElementById('toggle-dimensions-btn')
    };

    // --- CAD Helper Functions ---
    
    // Convert CM coordinates into Canvas coordinates (relative to canvas center)
    function cmToPx(cmVal) {
        return cmVal * state.scale;
    }
    
    function pxToCm(pxVal) {
        return pxVal / state.scale;
    }

    // Get overall center of the SVG Canvas coordinates
    function getCanvasCenter() {
        const bbox = elements.canvas.getBoundingClientRect();
        return {
            x: 1000 / 2, // SVG viewBox width/2
            y: 600 / 2   // SVG viewBox height/2
        };
    }

    // Snap to grid helper (in CM)
    function snapToGrid(val, snapSize) {
        if (snapSize <= 0) return val;
        return Math.round(val / snapSize) * snapSize;
    }

    // --- State Handlers ---

    // Initialize screen selector card grid
    function initSidebarSelectors() {
        elements.screenSelector.innerHTML = '';
        state.screens.forEach(device => {
            const card = document.createElement('div');
            card.className = `screen-select-card ${device.id === state.activeScreenId ? 'active' : ''}`;
            card.dataset.id = device.id;
            
            const isSpeaker = device.type === 'speaker';
            const sizeText = isSpeaker ? `Ø ${device.width.toFixed(1)} cm` : `${device.width} × ${device.height} cm`;
            
            card.innerHTML = `
                <div class="card-title">${device.name}</div>
                <div class="card-subtitle">${sizeText}</div>
            `;
            
            card.addEventListener('click', () => {
                selectScreen(device.id);
            });
            elements.screenSelector.appendChild(card);
        });
        
        const screensCount = state.screens.filter(s => s.type !== 'speaker').length;
        const speakersCount = state.screens.filter(s => s.type === 'speaker').length;
        elements.statCount.textContent = `${screensCount} Scr / ${speakersCount} Spk`;
    }

    // Set a screen as active, populate its details in sidebar
    function selectScreen(screenId) {
        state.activeScreenId = screenId;
        
        // Update selection states in DOM
        document.querySelectorAll('.screen-select-card').forEach(card => {
            card.classList.toggle('active', card.dataset.id === screenId);
        });
        
        // Update SVG rendering selection
        document.querySelectorAll('.screen-group').forEach(grp => {
            grp.classList.toggle('active', grp.id === `svg-group-${screenId}`);
        });

        // Update SVG speaker selection highlights
        document.querySelectorAll('.speaker-group-2d').forEach(grp => {
            grp.classList.toggle('active', grp.id === `svg-speaker-${screenId}`);
        });

        // Retrieve active screen data
        const device = state.screens.find(s => s.id === screenId);
        if (!device) return;
        
        elements.selectedScreenName.textContent = device.name;
        
        const isSpeaker = device.type === 'speaker';
        
        // Adapt properties panel labels and visibility
        const breadthGroup = elements.inputBreadth.closest('.form-group');
        const orientationGroup = elements.inputOrientation.closest('.form-group');
        const lengthLabel = elements.inputLength.closest('.form-group').querySelector('label');
        const sliderLabel = elements.sliderLength.closest('.form-group').querySelector('label');
        
        if (isSpeaker) {
            lengthLabel.textContent = "Diameter (cm)";
            sliderLabel.textContent = "Diameter Fine-Tune";
            if (breadthGroup) breadthGroup.style.display = 'none';
            if (orientationGroup) orientationGroup.style.display = 'none';
        } else {
            lengthLabel.textContent = "Length / Width (cm)";
            sliderLabel.textContent = "Dimensions Fine-Tune";
            if (breadthGroup) breadthGroup.style.display = 'block';
            if (orientationGroup) orientationGroup.style.display = 'block';
        }
        
        // Fill dimension inputs
        elements.inputLength.value = device.width;
        if (!isSpeaker) {
            elements.inputBreadth.value = device.height;
            elements.inputOrientation.value = device.orientation;
        }
        elements.inputThickness.value = device.depth;
        
        // Set slider values
        elements.sliderLength.min = isSpeaker ? 2 : 5;
        elements.sliderLength.max = isSpeaker ? 40 : 150;
        elements.sliderLength.value = device.width;
        
        // Fill position inputs
        elements.inputPosX.value = device.x;
        elements.inputPosY.value = device.y;
        elements.sliderPosX.value = device.x;
        elements.sliderPosY.value = device.y;
        
        drawCanvas();
        if (state.viewMode === '3d') {
            render3DModel();
        }
    }

    // Update dimensions of the active screen
    function updateActiveScreenDimensions(updates) {
        const device = state.screens.find(s => s.id === state.activeScreenId);
        if (!device) return;
        
        const isSpeaker = device.type === 'speaker';
        
        // Process orientation switches (only for displays)
        if (!isSpeaker && updates.orientation && updates.orientation !== device.orientation) {
            device.orientation = updates.orientation;
            // Swap width & height for visual display matching selection
            const temp = device.width;
            device.width = device.height;
            device.height = temp;
            
            // Re-populate inputs to reflect the swap
            elements.inputLength.value = device.width;
            elements.inputBreadth.value = device.height;
            elements.sliderLength.value = device.width;
        } else {
            if (updates.width !== undefined) {
                const minVal = isSpeaker ? 2 : 5;
                const val = Math.max(minVal, parseFloat(updates.width) || minVal);
                device.width = val;
                if (isSpeaker) {
                    device.height = val; // keep it circular
                }
            }
            if (!isSpeaker && updates.height !== undefined) {
                device.height = Math.max(5, parseFloat(updates.height) || 5);
            }
            if (updates.depth !== undefined) {
                device.depth = Math.max(0.1, parseFloat(updates.depth) || 0.1);
            }
        }
        
        // Update sidebar selector subtitle
        const card = document.querySelector(`.screen-select-card[data-id="${device.id}"]`);
        if (card) {
            if (isSpeaker) {
                card.querySelector('.card-subtitle').textContent = `Ø ${device.width.toFixed(1)} cm`;
            } else {
                card.querySelector('.card-subtitle').textContent = `${device.width} × ${device.height} cm`;
            }
        }
        
        drawCanvas();
        if (state.viewMode === '3d') {
            render3DModel();
        }
    }

    // Update position of the active screen
    function updateActiveScreenPosition(updates) {
        const screen = state.screens.find(s => s.id === state.activeScreenId);
        if (!screen) return;
        
        if (updates.x !== undefined) screen.x = parseFloat(updates.x) || 0;
        if (updates.y !== undefined) screen.y = parseFloat(updates.y) || 0;
        
        // Update inputs
        elements.inputPosX.value = screen.x;
        elements.inputPosY.value = screen.y;
        elements.sliderPosX.value = screen.x;
        elements.sliderPosY.value = screen.y;
        
        drawCanvas();
        if (state.viewMode === '3d') {
            render3DModel();
        }
    }

    // --- Boundary Box & Collision Algebra ---

    // Calculate Platform boundary box
    function getPlatformBoundingBox() {
        if (state.screens.length === 0) {
            return { minX: 0, maxX: 0, minY: 0, maxY: 0, width: 0, height: 0 };
        }
        
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        
        state.screens.forEach(screen => {
            const left = screen.x - screen.width / 2;
            const right = screen.x + screen.width / 2;
            const top = screen.y - screen.height / 2;
            const bottom = screen.y + screen.height / 2;
            
            if (left < minX) minX = left;
            if (right > maxX) maxX = right;
            if (top < minY) minY = top;
            if (bottom > maxY) maxY = bottom;
        });
        
        // Add asymmetric padding margins
        const padL = state.paddingLeft !== undefined ? state.paddingLeft : state.platformPadding;
        const padR = state.paddingRight !== undefined ? state.paddingRight : state.platformPadding;
        const padT = state.paddingTop !== undefined ? state.paddingTop : state.platformPadding;
        const padB = state.paddingBottom !== undefined ? state.paddingBottom : state.platformPadding;
        minX -= padL;
        maxX += padR;
        minY -= padT;
        maxY += padB;
        
        const width = maxX - minX;
        const height = maxY - minY;
        
        return { minX, maxX, minY, maxY, width, height };
    }

    // Check if any screens overlap
    function checkCollisions() {
        let hasOverlap = false;
        
        // O(N^2) overlap check
        for (let i = 0; i < state.screens.length; i++) {
            for (let j = i + 1; j < state.screens.length; j++) {
                const s1 = state.screens[i];
                const s2 = state.screens[j];
                
                const s1Left = s1.x - s1.width / 2;
                const s1Right = s1.x + s1.width / 2;
                const s1Top = s1.y - s1.height / 2;
                const s1Bottom = s1.y + s1.height / 2;
                
                const s2Left = s2.x - s2.width / 2;
                const s2Right = s2.x + s2.width / 2;
                const s2Top = s2.y - s2.height / 2;
                const s2Bottom = s2.y + s2.height / 2;
                
                // Axis-aligned bounding box intersection
                const overlapX = s1Left < s2Right && s1Right > s2Left;
                const overlapY = s1Top < s2Bottom && s1Bottom > s2Top;
                
                if (overlapX && overlapY) {
                    hasOverlap = true;
                    break;
                }
            }
            if (hasOverlap) break;
        }
        
        elements.overlapWarning.classList.toggle('visible', hasOverlap);
    }

    // --- Render Blueprint Canvas ---

    // Draw background CAD grid lines
    function drawGrid() {
        elements.gridGroup.innerHTML = '';
        const w = 1000;
        const h = 600;
        
        const patternHTML = `
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <rect width="40" height="40" fill="none" class="grid-bg-major"/>
                <path d="M 40 0 L 0 0 0 40" fill="none" class="grid-bg-major"/>
                <pattern id="grid-minor" width="8" height="8" patternUnits="userSpaceOnUse">
                    <path d="M 8 0 L 0 0 0 8" fill="none" class="grid-bg"/>
                </pattern>
                <rect width="40" height="40" fill="url(#grid-minor)"/>
            </pattern>
        `;
        
        elements.gridGroup.innerHTML = patternHTML + `<rect width="100%" height="100%" fill="url(#grid)" />`;
    }

    // Main Draw function to render all dynamic elements
    function drawCanvas() {
        const center = getCanvasCenter();
        const transform = `translate(${center.x + state.pan.x}, ${center.y + state.pan.y}) scale(${state.zoom})`;
        elements.transformGroup.setAttribute('transform', transform);
        
        // 1. Calculate and update Platform Bounding Rect
        const bounds = getPlatformBoundingBox();
        const pX = cmToPx(bounds.minX);
        const pY = cmToPx(bounds.minY);
        const pW = cmToPx(bounds.width);
        const pH = cmToPx(bounds.height);
        
        elements.platformRect.setAttribute('x', pX);
        elements.platformRect.setAttribute('y', pY);
        elements.platformRect.setAttribute('width', pW);
        elements.platformRect.setAttribute('height', pH);
        
        elements.platformOutline.setAttribute('x', pX);
        elements.platformOutline.setAttribute('y', pY);
        elements.platformOutline.setAttribute('width', pW);
        elements.platformOutline.setAttribute('height', pH);

        if (elements.borderLeft) {
            elements.borderLeft.setAttribute('x1', pX);
            elements.borderLeft.setAttribute('y1', pY);
            elements.borderLeft.setAttribute('x2', pX);
            elements.borderLeft.setAttribute('y2', pY + pH);
        }
        if (elements.borderRight) {
            elements.borderRight.setAttribute('x1', pX + pW);
            elements.borderRight.setAttribute('y1', pY);
            elements.borderRight.setAttribute('x2', pX + pW);
            elements.borderRight.setAttribute('y2', pY + pH);
        }
        if (elements.borderTop) {
            elements.borderTop.setAttribute('x1', pX);
            elements.borderTop.setAttribute('y1', pY);
            elements.borderTop.setAttribute('x2', pX + pW);
            elements.borderTop.setAttribute('y2', pY);
        }
        if (elements.borderBottom) {
            elements.borderBottom.setAttribute('x1', pX);
            elements.borderBottom.setAttribute('y1', pY + pH);
            elements.borderBottom.setAttribute('x2', pX + pW);
            elements.borderBottom.setAttribute('y2', pY + pH);
        }
        
        // Align Platform Title in the center of bounds
        const titleLabel = document.getElementById('platform-label');
        titleLabel.setAttribute('x', cmToPx(bounds.minX + bounds.width/2));
        titleLabel.setAttribute('y', cmToPx(bounds.minY + 5)); // 5 cm from top boundary
        
        // 2. Position the 4 Corner anchors (Blue circles)
        elements.anchorTL.setAttribute('cx', pX);
        elements.anchorTL.setAttribute('cy', pY);
        
        elements.anchorTR.setAttribute('cx', pX + pW);
        elements.anchorTR.setAttribute('cy', pY);
        
        elements.anchorBL.setAttribute('cx', pX);
        elements.anchorBL.setAttribute('cy', pY + pH);
        
        elements.anchorBR.setAttribute('cx', pX + pW);
        elements.anchorBR.setAttribute('cy', pY + pH);
        
        // Update stats panel
        elements.statW.textContent = `${bounds.width.toFixed(1)} cm`;
        elements.statH.textContent = `${bounds.height.toFixed(1)} cm`;
        const areaM2 = (bounds.width * bounds.height) / 10000; // cm² to m²
        elements.statArea.textContent = `${areaM2.toFixed(3)} m²`;

        // 3. Render Speakers & Screens
        elements.screensGroup.innerHTML = '';
        
        // 3.1 Render Speakers
        state.screens.filter(s => s.type === 'speaker').forEach(spk => {
            const rad = spk.width / 2;
            const radPx = cmToPx(rad);
            const cxPx = cmToPx(spk.x);
            const cyPx = cmToPx(spk.y);

            const sGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            sGroup.setAttribute('id', `svg-speaker-${spk.id}`);
            sGroup.setAttribute('class', `speaker-group-2d ${spk.id === state.activeScreenId ? 'active' : ''}`);
            sGroup.style.cursor = 'pointer';

            // Outer speaker chassis rim
            const outer = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            outer.setAttribute('cx', cxPx);
            outer.setAttribute('cy', cyPx);
            outer.setAttribute('r', radPx);
            outer.setAttribute('class', 'speaker-outer-2d');

            // Speaker mesh grille pattern
            const grille = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            grille.setAttribute('cx', cxPx);
            grille.setAttribute('cy', cyPx);
            grille.setAttribute('r', Math.max(1, radPx - 2));
            grille.setAttribute('class', 'speaker-grille-2d');

            // Inner driver cap
            const innerRim = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            innerRim.setAttribute('cx', cxPx);
            innerRim.setAttribute('cy', cyPx);
            innerRim.setAttribute('r', Math.max(1, radPx * 0.45));
            innerRim.setAttribute('class', 'speaker-tweeter-outer-2d');

            // Center tweeter dome
            const tweeter = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            tweeter.setAttribute('cx', cxPx);
            tweeter.setAttribute('cy', cyPx);
            tweeter.setAttribute('r', Math.max(1, radPx * 0.3));
            tweeter.setAttribute('class', 'speaker-tweeter-cone-2d');

            sGroup.appendChild(outer);
            sGroup.appendChild(grille);
            sGroup.appendChild(innerRim);
            sGroup.appendChild(tweeter);

            // Drag and click listeners for speakers
            sGroup.addEventListener('mousedown', (e) => startDrag(e, spk));
            
            elements.screensGroup.appendChild(sGroup);
        });

        // 3.2 Render Screens
        state.screens.filter(s => s.type !== 'speaker').forEach(screen => {
            const screenW = cmToPx(screen.width);
            const screenH = cmToPx(screen.height);
            const screenX = cmToPx(screen.x) - screenW / 2;
            const screenY = cmToPx(screen.y) - screenH / 2;
            
            const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            group.setAttribute('id', `svg-group-${screen.id}`);
            group.setAttribute('class', `screen-group ${screen.id === state.activeScreenId ? 'active' : ''}`);
            
            // Outer Bezel / Border
            const bezel = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            bezel.setAttribute('x', screenX);
            bezel.setAttribute('y', screenY);
            bezel.setAttribute('width', screenW);
            bezel.setAttribute('height', screenH);
            bezel.setAttribute('class', 'screen-outer');
            
            // Display glass effect
            const glass = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            glass.setAttribute('x', screenX + 3);
            glass.setAttribute('y', screenY + 3);
            glass.setAttribute('width', Math.max(0, screenW - 6));
            glass.setAttribute('height', Math.max(0, screenH - 6));
            glass.setAttribute('class', 'screen-glass');
            
            // Highlight inner screen panel
            const screenInner = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            screenInner.setAttribute('x', screenX + 4);
            screenInner.setAttribute('y', screenY + 4);
            screenInner.setAttribute('width', Math.max(0, screenW - 8));
            screenInner.setAttribute('height', Math.max(0, screenH - 8));
            screenInner.setAttribute('class', 'screen-inner-display');
            
            // Labels (Primary Label)
            const labelText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            labelText.setAttribute('x', screenX + screenW / 2);
            labelText.setAttribute('y', screenY + screenH / 2 - 4);
            labelText.setAttribute('class', 'screen-label');
            labelText.textContent = screen.label;
            
            // Metrics (Secondary Size Info)
            const dimensionsText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            dimensionsText.setAttribute('x', screenX + screenW / 2);
            dimensionsText.setAttribute('y', screenY + screenH / 2 + 10);
            dimensionsText.setAttribute('class', 'screen-resolution');
            dimensionsText.textContent = `${screen.width.toFixed(1)} × ${screen.height.toFixed(1)} cm`;
            
            // Depth/Thickness Info
            const depthText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            depthText.setAttribute('x', screenX + screenW / 2);
            depthText.setAttribute('y', screenY + screenH / 2 + 22);
            depthText.setAttribute('class', 'screen-depth-tag');
            depthText.textContent = `D: ${screen.depth.toFixed(1)} cm`;
            
            // Add components to screen group
            group.appendChild(bezel);
            group.appendChild(glass);
            group.appendChild(screenInner);
            group.appendChild(labelText);
            group.appendChild(dimensionsText);
            group.appendChild(depthText);
            
            // Drag listeners
            group.addEventListener('mousedown', (e) => startDrag(e, screen));
            
            elements.screensGroup.appendChild(group);
        });

        // 4. Render CAD Dimension Lines for All Displays and board gaps
        renderAllDimensions();
        
        // 5. Check overlapping collisions
        checkCollisions();
    }

    // Dynamic ray-cast clearance algorithm for all displays and speakers
    function calculateClearances(bounds) {
        const boxes = state.screens.map(s => {
            const halfW = s.width / 2;
            const halfH = s.height / 2;
            return {
                id: s.id,
                type: s.type,
                x: s.x,
                y: s.y,
                left: s.x - halfW,
                right: s.x + halfW,
                top: s.y - halfH,
                bottom: s.y + halfH
            };
        });

        const clearances = [];

        boxes.forEach(E => {
            // Determine allowed directions
            let directions = ['left', 'right', 'top', 'bottom'];
            if (E.type === 'speaker') {
                if (E.id === 'spk-tl') directions = ['left', 'top'];
                else if (E.id === 'spk-tr') directions = ['right', 'top'];
                else if (E.id === 'spk-bl') directions = ['left', 'bottom'];
                else if (E.id === 'spk-br') directions = ['right', 'bottom'];
            }

            // 1. Left Raycast
            if (directions.includes('left')) {
                const blockers = boxes.filter(O => O.id !== E.id && O.top <= E.y && O.bottom >= E.y && O.right <= E.left);
                if (blockers.length > 0) {
                    let blocker = blockers[0];
                    for (let i = 1; i < blockers.length; i++) {
                        if (blockers[i].right > blocker.right) blocker = blockers[i];
                    }
                    const gap = E.left - blocker.right;
                    if (gap > 0.1) {
                        clearances.push({ start: blocker.right, end: E.left, level: E.y, direction: 'h', value: gap });
                    }
                } else {
                    const gap = E.left - bounds.minX;
                    if (gap > 0.1) {
                        clearances.push({ start: bounds.minX, end: E.left, level: E.y, direction: 'h', value: gap });
                    }
                }
            }

            // 2. Right Raycast
            if (directions.includes('right')) {
                const blockers = boxes.filter(O => O.id !== E.id && O.top <= E.y && O.bottom >= E.y && O.left >= E.right);
                if (blockers.length > 0) {
                    let blocker = blockers[0];
                    for (let i = 1; i < blockers.length; i++) {
                        if (blockers[i].left < blocker.left) blocker = blockers[i];
                    }
                    if (!(E.top <= blocker.y && E.bottom >= blocker.y)) {
                        const gap = blocker.left - E.right;
                        if (gap > 0.1) {
                            clearances.push({ start: E.right, end: blocker.left, level: E.y, direction: 'h', value: gap });
                        }
                    }
                } else {
                    const gap = bounds.maxX - E.right;
                    if (gap > 0.1) {
                        clearances.push({ start: E.right, end: bounds.maxX, level: E.y, direction: 'h', value: gap });
                    }
                }
            }

            // 3. Top Raycast
            if (directions.includes('top')) {
                const blockers = boxes.filter(O => O.id !== E.id && O.left <= E.x && O.right >= E.x && O.bottom <= E.top);
                if (blockers.length > 0) {
                    let blocker = blockers[0];
                    for (let i = 1; i < blockers.length; i++) {
                        if (blockers[i].bottom > blocker.bottom) blocker = blockers[i];
                    }
                    const gap = E.top - blocker.bottom;
                    if (gap > 0.1) {
                        clearances.push({ start: E.x, end: blocker.bottom, level: E.top, direction: 'v', value: gap });
                    }
                } else {
                    const gap = E.top - bounds.minY;
                    if (gap > 0.1) {
                        clearances.push({ start: E.x, end: bounds.minY, level: E.top, direction: 'v', value: gap });
                    }
                }
            }

            // 4. Bottom Raycast
            if (directions.includes('bottom')) {
                const blockers = boxes.filter(O => O.id !== E.id && O.left <= E.x && O.right >= E.x && O.top >= E.bottom);
                if (blockers.length > 0) {
                    let blocker = blockers[0];
                    for (let i = 1; i < blockers.length; i++) {
                        if (blockers[i].top < blocker.top) blocker = blockers[i];
                    }
                    if (!(E.left <= blocker.x && E.right >= blocker.x)) {
                        const gap = blocker.top - E.bottom;
                        if (gap > 0.1) {
                            clearances.push({ start: E.x, end: E.bottom, level: blocker.top, direction: 'v', value: gap });
                        }
                    }
                } else {
                    const gap = bounds.maxY - E.bottom;
                    if (gap > 0.1) {
                        clearances.push({ start: E.x, end: E.bottom, level: bounds.maxY, direction: 'v', value: gap });
                    }
                }
            }
        });

        return clearances;
    }

    // Render CAD dimension measurement arrows on ALL screens, board, and screen-to-screen gaps
    function renderAllDimensions() {
        elements.dimensionsGroup.innerHTML = '';
        
        if (!state.showDimensions) return; // Skip rendering dimensions if toggled off
        
        const bounds = getPlatformBoundingBox();
        const pX = cmToPx(bounds.minX);
        const pY = cmToPx(bounds.minY);
        const pW = cmToPx(bounds.width);
        const pH = cmToPx(bounds.height);
        
        // 1. --- BACKGROUND COCKPIT PLATFORM BOARD DIMENSIONS (Amber/Warning) ---
        const boardDimH = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        const boardHLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        const offsetBoardH = pY - 32; // position above the board
        boardHLine.setAttribute('x1', pX);
        boardHLine.setAttribute('y1', offsetBoardH);
        boardHLine.setAttribute('x2', pX + pW);
        boardHLine.setAttribute('y2', offsetBoardH);
        boardHLine.setAttribute('stroke', 'var(--accent-warning)');
        boardHLine.setAttribute('stroke-width', '1.5');
        
        // Extension guide lines
        const extL = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        extL.setAttribute('x1', pX); extL.setAttribute('y1', pY);
        extL.setAttribute('x2', pX); extL.setAttribute('y2', offsetBoardH - 5);
        extL.setAttribute('stroke', 'rgba(245, 158, 11, 0.25)'); extL.setAttribute('stroke-width', '1');
        extL.setAttribute('stroke-dasharray', '2 2');
        
        const extR = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        extR.setAttribute('x1', pX + pW); extR.setAttribute('y1', pY);
        extR.setAttribute('x2', pX + pW); extR.setAttribute('y2', offsetBoardH - 5);
        extR.setAttribute('stroke', 'rgba(245, 158, 11, 0.25)'); extR.setAttribute('stroke-width', '1');
        extR.setAttribute('stroke-dasharray', '2 2');
        
        // Text label
        const txtBoardH = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        txtBoardH.setAttribute('x', pX + pW / 2);
        txtBoardH.setAttribute('y', offsetBoardH - 6);
        txtBoardH.setAttribute('fill', 'var(--accent-warning)');
        txtBoardH.style.fontFamily = 'var(--font-mono)';
        txtBoardH.style.fontSize = '10px';
        txtBoardH.style.fontWeight = 'bold';
        txtBoardH.style.textAnchor = 'middle';
        txtBoardH.textContent = `Board Width: ${bounds.width.toFixed(1)} cm`;
        
        boardDimH.appendChild(boardHLine);
        boardDimH.appendChild(extL);
        boardDimH.appendChild(extR);
        boardDimH.appendChild(txtBoardH);
        elements.dimensionsGroup.appendChild(boardDimH);
        
        // Vertical board height line
        const boardDimV = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        const boardVLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        const offsetBoardV = pX - 32; // position left of the board
        boardVLine.setAttribute('x1', offsetBoardV);
        boardVLine.setAttribute('y1', pY);
        boardVLine.setAttribute('x2', offsetBoardV);
        boardVLine.setAttribute('y2', pY + pH);
        boardVLine.setAttribute('stroke', 'var(--accent-warning)');
        boardVLine.setAttribute('stroke-width', '1.5');
        
        const extT = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        extT.setAttribute('x1', pX); extT.setAttribute('y1', pY);
        extT.setAttribute('x2', offsetBoardV - 5); extT.setAttribute('y2', pY);
        extT.setAttribute('stroke', 'rgba(245, 158, 11, 0.25)'); extT.setAttribute('stroke-width', '1');
        extT.setAttribute('stroke-dasharray', '2 2');
        
        const extB = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        extB.setAttribute('x1', pX); extB.setAttribute('y1', pY + pH);
        extB.setAttribute('x2', offsetBoardV - 5); extB.setAttribute('y2', pY + pH);
        extB.setAttribute('stroke', 'rgba(245, 158, 11, 0.25)'); extB.setAttribute('stroke-width', '1');
        extB.setAttribute('stroke-dasharray', '2 2');
        
        const txtBoardV = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        txtBoardV.setAttribute('x', offsetBoardV - 6);
        txtBoardV.setAttribute('y', pY + pH / 2);
        txtBoardV.setAttribute('fill', 'var(--accent-warning)');
        txtBoardV.style.fontFamily = 'var(--font-mono)';
        txtBoardV.style.fontSize = '10px';
        txtBoardV.style.fontWeight = 'bold';
        txtBoardV.style.textAnchor = 'middle';
        txtBoardV.style.writingMode = 'vertical-rl';
        txtBoardV.textContent = `Board Height: ${bounds.height.toFixed(1)} cm`;
        
        boardDimV.appendChild(boardVLine);
        boardDimV.appendChild(extT);
        boardDimV.appendChild(extB);
        boardDimV.appendChild(txtBoardV);
        elements.dimensionsGroup.appendChild(boardDimV);
           // 2. --- INDIVIDUAL SCREEN MODULE SIZES (Cyan/Slate) ---
        state.screens.filter(s => s.type !== 'speaker').forEach(screen => {
            const active = screen.id === state.activeScreenId;
            const color = active ? 'var(--accent-primary)' : 'var(--text-secondary)';
            const arrowMarker = active ? 'url(#arrow-active)' : 'url(#arrow)';
            
            const sW = cmToPx(screen.width);
            const sH = cmToPx(screen.height);
            const sX = cmToPx(screen.x);
            const sY = cmToPx(screen.y);
            
            const left = sX - sW / 2;
            const right = sX + sW / 2;
            const top = sY - sH / 2;
            const bottom = sY + sH / 2;
            
            const offset = 14; // spacing from screen edges
            
            // Width Dimension
            const scrDimW = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            const wLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            wLine.setAttribute('x1', left);
            wLine.setAttribute('y1', bottom + offset);
            wLine.setAttribute('x2', right);
            wLine.setAttribute('y2', bottom + offset);
            wLine.setAttribute('stroke', color);
            wLine.setAttribute('stroke-width', '1.1');
            wLine.setAttribute('marker-start', arrowMarker);
            wLine.setAttribute('marker-end', arrowMarker);
            
            const labelBgW = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            labelBgW.setAttribute('x', sX - 16);
            labelBgW.setAttribute('y', bottom + offset - 5);
            labelBgW.setAttribute('width', 32);
            labelBgW.setAttribute('height', 10);
            labelBgW.setAttribute('fill', '#090c15');
            
            const textW = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            textW.setAttribute('x', sX);
            textW.setAttribute('y', bottom + offset + 3);
            textW.setAttribute('class', 'dim-text');
            textW.setAttribute('fill', color);
            textW.style.fontSize = '8px';
            if (active) textW.style.fontWeight = 'bold';
            textW.textContent = `${screen.width.toFixed(1)}`;
            
            scrDimW.appendChild(wLine);
            scrDimW.appendChild(labelBgW);
            scrDimW.appendChild(textW);
            elements.dimensionsGroup.appendChild(scrDimW);
            
            // Height Dimension
            const scrDimH = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            const hLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            hLine.setAttribute('x1', right + offset);
            hLine.setAttribute('y1', top);
            hLine.setAttribute('x2', right + offset);
            hLine.setAttribute('y2', bottom);
            hLine.setAttribute('stroke', color);
            hLine.setAttribute('stroke-width', '1.1');
            hLine.setAttribute('marker-start', arrowMarker);
            hLine.setAttribute('marker-end', arrowMarker);
            
            const labelBgH = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            labelBgH.setAttribute('x', right + offset - 5);
            labelBgH.setAttribute('y', sY - 8);
            labelBgH.setAttribute('width', 10);
            labelBgH.setAttribute('height', 16);
            labelBgH.setAttribute('fill', '#090c15');
            
            const textH = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            textH.setAttribute('x', right + offset);
            textH.setAttribute('y', sY + 3);
            textH.setAttribute('class', 'dim-text');
            textH.setAttribute('fill', color);
            textH.style.fontSize = '8px';
            if (active) textH.style.fontWeight = 'bold';
            textH.textContent = `${screen.height.toFixed(1)}`;
            
            scrDimH.appendChild(hLine);
            scrDimH.appendChild(labelBgH);
            scrDimH.appendChild(textH);
            elements.dimensionsGroup.appendChild(scrDimH);

            // --- DRAW DISPLAY CLEARANCE TO BOARD EDGES (WALLS) ---
            // Generic loop removed to prevent overlapping arrows. Explicit non-overlapping clearances are drawn below.
        });
        
        // 3. --- DYNAMIC CLEARANCES & WALL CLEARANCES (Ray-cast based) ---
        const clearances = calculateClearances(bounds);
        clearances.forEach(c => {
            drawGapLine2D(c.start, c.end, c.level, c.direction, c.value);
        });

        // 4. --- INDIVIDUAL SPEAKER DIAMETERS ---
        state.screens.filter(s => s.type === 'speaker').forEach(spk => {
            const active = spk.id === state.activeScreenId;
            const color = active ? 'var(--accent-primary)' : 'rgba(56, 189, 248, 0.6)';
            const arrowMarker = active ? 'url(#arrow-active)' : 'url(#arrow)';
            
            const cx = cmToPx(spk.x);
            const cy = cmToPx(spk.y);
            const radPx = cmToPx(spk.width / 2);
            
            const angle = -45 * Math.PI / 180; // 45 deg up-right direction
            const xEdge1 = cx + radPx * Math.cos(angle);
            const yEdge1 = cy + radPx * Math.sin(angle);
            const xEdge2 = cx - radPx * Math.cos(angle);
            const yEdge2 = cy - radPx * Math.sin(angle);
            
            const spkDim = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            
            // Inner arrow pointing diameter edges
            const dimLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            dimLine.setAttribute('x1', xEdge2);
            dimLine.setAttribute('y1', yEdge2);
            dimLine.setAttribute('x2', xEdge1);
            dimLine.setAttribute('y2', yEdge1);
            dimLine.setAttribute('stroke', color);
            dimLine.setAttribute('stroke-width', '1.1');
            dimLine.setAttribute('marker-start', arrowMarker);
            dimLine.setAttribute('marker-end', arrowMarker);
            
            // Diagonal leader lines extending outwards
            const leaderLine = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
            const xExt = xEdge1 + 12 * Math.cos(angle);
            const yExt = yEdge1 + 12 * Math.sin(angle);
            const xFlat = xExt + 20; // horizontal cap
            
            leaderLine.setAttribute('points', `${xEdge1},${yEdge1} ${xExt},${yExt} ${xFlat},${yExt}`);
            leaderLine.setAttribute('stroke', color);
            leaderLine.setAttribute('stroke-width', '1');
            leaderLine.setAttribute('fill', 'none');
            
            // Text tag "Ø X cm"
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', xExt + 2);
            text.setAttribute('y', yExt - 4);
            text.setAttribute('class', 'speaker-dim-text-2d');
            text.setAttribute('fill', color);
            if (active) text.style.fontWeight = 'bold';
            text.textContent = `Ø ${spk.width.toFixed(1)} cm`;
            
            spkDim.appendChild(dimLine);
            spkDim.appendChild(leaderLine);
            spkDim.appendChild(text);
            elements.dimensionsGroup.appendChild(spkDim);
        });
    }

    function drawGapLine2D(coordStart, coordEndVal1, coordEndVal2, direction, valueCm) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        let midX, midY;
        
        if (direction === 'h') {
            const x1 = cmToPx(coordStart);
            const x2 = cmToPx(coordEndVal1);
            const y = cmToPx(coordEndVal2);
            
            line.setAttribute('x1', x1);
            line.setAttribute('y1', y);
            line.setAttribute('x2', x2);
            line.setAttribute('y2', y);
            
            midX = (x1 + x2) / 2;
            midY = y;
        } else {
            const x = cmToPx(coordStart);
            const y1 = cmToPx(coordEndVal1);
            const y2 = cmToPx(coordEndVal2);
            
            line.setAttribute('x1', x);
            line.setAttribute('y1', y1);
            line.setAttribute('x2', x);
            line.setAttribute('y2', y2);
            
            midX = x;
            midY = (y1 + y2) / 2;
        }
        
        line.setAttribute('class', 'gap-line-2d');
        
        const labelBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        labelBg.setAttribute('x', midX - 16);
        labelBg.setAttribute('y', midY - 6);
        labelBg.setAttribute('width', 32);
        labelBg.setAttribute('height', 12);
        labelBg.setAttribute('class', 'gap-text-bg-2d');
        
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', midX);
        text.setAttribute('y', midY + 3);
        text.setAttribute('class', 'gap-text-2d');
        text.setAttribute('text-anchor', 'middle');
        text.textContent = `${valueCm.toFixed(1)}`;
        
        g.appendChild(line);
        g.appendChild(labelBg);
        g.appendChild(text);
        elements.dimensionsGroup.appendChild(g);
    }

    // --- Interactive Drag and Drop Handlers (2D Canvas) ---
    
    function startDrag(e, screen) {
        e.stopPropagation();
        
        // Active selection
        selectScreen(screen.id);
        
        state.draggedScreen = screen;
        
        // Get mouse coordinates relative to SVG canvas
        const pt = getMousePositionOnSvg(e);
        
        // Convert screen center CM coordinate to Px
        const screenPxX = cmToPx(screen.x);
        const screenPxY = cmToPx(screen.y);
        
        // Offset between mouse click point and screen center
        state.dragOffset.x = pt.x - screenPxX;
        state.dragOffset.y = pt.y - screenPxY;
        
        state.dragStartPos.x = screen.x;
        state.dragStartPos.y = screen.y;
        
        elements.canvas.addEventListener('mousemove', drag);
        elements.canvas.addEventListener('mouseup', endDrag);
        elements.canvas.addEventListener('mouseleave', endDrag);
    }

    function drag(e) {
        if (!state.draggedScreen) return;
        
        const pt = getMousePositionOnSvg(e);
        
        // Calculate new pixel position of the screen center
        let newPxX = pt.x - state.dragOffset.x;
        let newPxY = pt.y - state.dragOffset.y;
        
        // Convert pixel back to CM
        let newCmX = pxToCm(newPxX);
        let newCmY = pxToCm(newPxY);
        
        // Snap to grid
        newCmX = snapToGrid(newCmX, state.gridSnapSize);
        newCmY = snapToGrid(newCmY, state.gridSnapSize);
        
        // Boundary limit (Dashboard limit, e.g. Max 150cm from center)
        newCmX = Math.max(-150, Math.min(150, newCmX));
        newCmY = Math.max(-100, Math.min(100, newCmY));
        
        // Update state and refresh canvas elements
        state.draggedScreen.x = newCmX;
        state.draggedScreen.y = newCmY;
        
        // Real-time update sidebar coords
        elements.inputPosX.value = newCmX;
        elements.inputPosY.value = newCmY;
        elements.sliderPosX.value = newCmX;
        elements.sliderPosY.value = newCmY;
        
        // Show alignment snap lines
        drawAlignmentGuides(state.draggedScreen);
        
        drawCanvas();
    }

    function endDrag() {
        if (state.draggedScreen) {
            state.draggedScreen = null;
            elements.alignmentGuides.innerHTML = ''; // Clear guides
            elements.canvas.removeEventListener('mousemove', drag);
            elements.canvas.removeEventListener('mouseup', endDrag);
            elements.canvas.removeEventListener('mouseleave', endDrag);
        }
    }

    function startBorderDrag(e, borderName) {
        e.preventDefault();
        e.stopPropagation();
        
        state.draggedBorder = borderName;
        
        elements.canvas.addEventListener('mousemove', dragBorder);
        elements.canvas.addEventListener('mouseup', endBorderDrag);
        elements.canvas.addEventListener('mouseleave', endBorderDrag);
    }

    function dragBorder(e) {
        if (!state.draggedBorder) return;
        
        const pt = getMousePositionOnSvg(e);
        const mouseCmX = pxToCm(pt.x);
        const mouseCmY = pxToCm(pt.y);
        
        const bounds = getPlatformBoundingBox();
        const minPadding = 3.0; // cm
        
        if (state.draggedBorder === 'left') {
            let newMinX = mouseCmX;
            const maxAllowed = Math.min(...state.screens.map(S => bounds.maxX - 2 * minPadding - S.width));
            if (newMinX > maxAllowed) newMinX = maxAllowed;
            
            state.screens.forEach(S => {
                S.x = Math.max(newMinX + minPadding + S.width/2, S.x);
                S.x = Math.min(S.x, bounds.maxX - minPadding - S.width/2);
            });
            
            const min_screen_left = Math.min(...state.screens.map(S => S.x - S.width/2));
            state.paddingLeft = Math.max(minPadding, min_screen_left - newMinX);
            
        } else if (state.draggedBorder === 'right') {
            let newMaxX = mouseCmX;
            const minAllowed = Math.max(...state.screens.map(S => bounds.minX + 2 * minPadding + S.width));
            if (newMaxX < minAllowed) newMaxX = minAllowed;
            
            state.screens.forEach(S => {
                S.x = Math.min(newMaxX - minPadding - S.width/2, S.x);
                S.x = Math.max(S.x, bounds.minX + minPadding + S.width/2);
            });
            
            const max_screen_right = Math.max(...state.screens.map(S => S.x + S.width/2));
            state.paddingRight = Math.max(minPadding, newMaxX - max_screen_right);
            
        } else if (state.draggedBorder === 'top') {
            let newMinY = mouseCmY;
            const maxAllowed = Math.min(...state.screens.map(S => bounds.maxY - 2 * minPadding - S.height));
            if (newMinY > maxAllowed) newMinY = maxAllowed;
            
            state.screens.forEach(S => {
                S.y = Math.max(newMinY + minPadding + S.height/2, S.y);
                S.y = Math.min(S.y, bounds.maxY - minPadding - S.height/2);
            });
            
            const min_screen_top = Math.min(...state.screens.map(S => S.y - S.height/2));
            state.paddingTop = Math.max(minPadding, min_screen_top - newMinY);
            
        } else if (state.draggedBorder === 'bottom') {
            let newMaxY = mouseCmY;
            const minAllowed = Math.max(...state.screens.map(S => bounds.minY + 2 * minPadding + S.height));
            if (newMaxY < minAllowed) newMaxY = minAllowed;
            
            state.screens.forEach(S => {
                S.y = Math.min(newMaxY - minPadding - S.height/2, S.y);
                S.y = Math.max(S.y, bounds.minY + minPadding + S.height/2);
            });
            
            const max_screen_bottom = Math.max(...state.screens.map(S => S.y + S.height/2));
            state.paddingBottom = Math.max(minPadding, newMaxY - max_screen_bottom);
        }
        
        // Sync sliders in sidebar
        const activeScreen = state.screens.find(s => s.id === state.activeScreenId);
        if (activeScreen) {
            elements.inputPosX.value = activeScreen.x.toFixed(1);
            elements.inputPosY.value = activeScreen.y.toFixed(1);
            elements.sliderPosX.value = activeScreen.x;
            elements.sliderPosY.value = activeScreen.y;
        }
        
        drawCanvas();
        if (state.viewMode === '3d') render3DModel();
    }

    function endBorderDrag() {
        if (state.draggedBorder) {
            state.draggedBorder = null;
            elements.canvas.removeEventListener('mousemove', dragBorder);
            elements.canvas.removeEventListener('mouseup', endBorderDrag);
            elements.canvas.removeEventListener('mouseleave', endBorderDrag);
        }
    }

    // Helper to calculate mouse position on the dynamic scaled zoom/panned SVG transform group
    function getMousePositionOnSvg(e) {
        const svg = elements.canvas;
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        
        // Transform the coordinate matrix to match grid transformation
        const matrix = elements.transformGroup.getScreenCTM().inverse();
        return pt.matrixTransform(matrix);
    }

    // Draw smart alignment helpers to guide UI layouts
    function drawAlignmentGuides(draggedScreen) {
        elements.alignmentGuides.innerHTML = '';
        
        state.screens.forEach(s => {
            if (s.id === draggedScreen.id) return;
            
            // X-axis alignment guide (Vertical snapping line)
            if (Math.abs(s.x - draggedScreen.x) < 2.0) {
                // snap and align vertical center
                draggedScreen.x = s.x;
                elements.inputPosX.value = s.x;
                elements.sliderPosX.value = s.x;
                
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', cmToPx(s.x));
                line.setAttribute('y1', -1000);
                line.setAttribute('x2', cmToPx(s.x));
                line.setAttribute('y2', 1000);
                line.setAttribute('class', 'alignment-guide');
                elements.alignmentGuides.appendChild(line);
            }
            
            // Y-axis alignment guide (Horizontal snapping line)
            if (Math.abs(s.y - draggedScreen.y) < 2.0) {
                // snap and align horizontal center
                draggedScreen.y = s.y;
                elements.inputPosY.value = s.y;
                elements.sliderPosY.value = s.y;
                
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', -1000);
                line.setAttribute('y1', cmToPx(s.y));
                line.setAttribute('x2', 1000);
                line.setAttribute('y2', cmToPx(s.y));
                line.setAttribute('class', 'alignment-guide');
                elements.alignmentGuides.appendChild(line);
            }
        });
    }

    // --- Pan & Zoom Logic (2D canvas navigation) ---
    
    elements.canvas.addEventListener('mousedown', (e) => {
        // If clicking directly on a screen group, anchor, or border handle, don't pan
        if (e.target.closest('.screen-group') || 
            e.target.closest('.corner-anchor') || 
            e.target.closest('.platform-border-handle') ||
            e.target.closest('.speaker-group-2d')) return;
        
        state.isPanning = true;
        state.panStart.x = e.clientX - state.pan.x;
        state.panStart.y = e.clientY - state.pan.y;
        elements.canvas.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', (e) => {
        if (!state.isPanning) return;
        state.pan.x = e.clientX - state.panStart.x;
        state.pan.y = e.clientY - state.panStart.y;
        drawCanvas();
    });

    window.addEventListener('mouseup', () => {
        state.isPanning = false;
        elements.canvas.style.cursor = 'grab';
    });

    elements.canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const zoomIntensity = 0.1;
        const previousZoom = state.zoom;
        
        if (e.deltaY < 0) {
            state.zoom = Math.min(4.0, state.zoom + zoomIntensity);
        } else {
            state.zoom = Math.max(0.4, state.zoom - zoomIntensity);
        }
        
        drawCanvas();
    });

    // Zoom Buttons
    elements.btnZoomIn.addEventListener('click', () => {
        state.zoom = Math.min(4.0, state.zoom + 0.2);
        drawCanvas();
    });

    elements.btnZoomOut.addEventListener('click', () => {
        state.zoom = Math.max(0.4, state.zoom - 0.2);
        drawCanvas();
    });

    elements.btnZoomReset.addEventListener('click', () => {
        state.zoom = 1.0;
        state.pan.x = 0;
        state.pan.y = 0;
        drawCanvas();
    });

    // --- 3D Isometric View Model Logic ---

    // Toggle View modes
    elements.view2dBtn.addEventListener('click', () => {
        setViewMode('2d');
    });

    // Toggle Dimensions visibility Button Listener
    elements.btnToggleDimensions.addEventListener('click', () => {
        state.showDimensions = !state.showDimensions;
        
        // Update Button UI state classes and text
        elements.btnToggleDimensions.classList.toggle('active', state.showDimensions);
        elements.btnToggleDimensions.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="9" x2="20" y2="9"></line><line x1="4" y1="15" x2="20" y2="15"></line><line x1="10" y1="9" x2="10" y2="15"></line><line x1="14" y1="9" x2="14" y2="15"></line></svg>
            Dimensions: ${state.showDimensions ? 'ON' : 'OFF'}
        `;
        
        // Update class on container for CSS transitions
        elements.threeDLayer.classList.toggle('show-dimensions', state.showDimensions);
        
        // Re-draw Blueprints
        drawCanvas();
        if (state.viewMode === '3d') {
            render3DModel();
        }
    });

    elements.view3dBtn.addEventListener('click', () => {
        setViewMode('3d');
    });

    function setViewMode(mode) {
        state.viewMode = mode;
        elements.view2dBtn.classList.toggle('active', mode === '2d');
        elements.view3dBtn.classList.toggle('active', mode === '3d');
        
        if (mode === '3d') {
            elements.threeDLayer.classList.add('active');
            render3DModel();
        } else {
            elements.threeDLayer.classList.remove('active');
            drawCanvas();
        }
    }

    // Render 3D orthographic projection using CSS 3D Transforms
    function render3DModel() {
        const bounds = getPlatformBoundingBox();
        const cmToPx3D = 6.0; // 3D specific scaling factor (pixels per cm)
        
        // 1. Position and dimension the 3D Cockpit Platform Base Plate
        const pW = bounds.width * cmToPx3D;
        const pH = bounds.height * cmToPx3D;
        
        elements.platform3dModel.style.width = `${pW}px`;
        elements.platform3dModel.style.height = `${pH}px`;
        // Centering the dashboard plate in viewport
        elements.platform3dModel.style.left = `calc(50% - ${pW/2}px)`;
        elements.platform3dModel.style.top = `calc(50% - ${pH/2}px)`;
        
        // Clear previous screens, save platform base
        elements.scene3d.innerHTML = '';
        elements.scene3d.appendChild(elements.platform3dModel);        // 2. Render each screen as a 3D box containing 6 faces (filtering out speakers)
        state.screens.filter(s => s.type !== 'speaker').forEach(screen => {
            const sW = screen.width * cmToPx3D;
            const sH = screen.height * cmToPx3D;
            const sD = screen.depth * cmToPx3D; // Screen thickness in pixels
            
            // X & Y position relative to platform bounds top-left corner
            const relativeX = (screen.x - bounds.minX) * cmToPx3D - sW/2;
            const relativeY = (screen.y - bounds.minY) * cmToPx3D - sH/2;
            
            const box = document.createElement('div');
            box.className = `screen-3d-box ${screen.id === state.activeScreenId ? 'active' : ''}`;
            box.style.width = `${sW}px`;
            box.style.height = `${sH}px`;
            box.style.left = `${relativeX}px`;
            box.style.top = `${relativeY}px`;
            // Raise the screen slightly above the dashboard base plate
            box.style.transform = `translateZ(5px)`; 
            box.dataset.id = screen.id;
            
            // Click listener for selecting screens in 3D too
            box.addEventListener('click', (e) => {
                e.stopPropagation();
                selectScreen(screen.id);
            });
            
            // Front Face (Displays the GUI and text info)
            const fFront = document.createElement('div');
            fFront.className = 'face front';
            fFront.style.width = `${sW}px`;
            fFront.style.height = `${sH}px`;
            fFront.style.transform = `translateZ(${sD}px)`;
            
            fFront.innerHTML = `
                <div class="screen-3d-title">${screen.label}</div>
                <div class="screen-3d-desc">${screen.width.toFixed(0)}x${screen.height.toFixed(0)}x${screen.depth.toFixed(1)} cm</div>
            `;
 
            // Append 3D dimension overlays to ALL screen modules (color coded by CSS active class)
            const dimH = document.createElement('div');
            dimH.className = 'dim-3d-h';
            dimH.innerHTML = `
                <div class="dim-3d-h-line"></div>
                <div class="dim-3d-text">${screen.width.toFixed(1)} cm</div>
            `;
            
            const dimV = document.createElement('div');
            dimV.className = 'dim-3d-v';
            dimV.innerHTML = `
                <div class="dim-3d-v-line"></div>
                <div class="dim-3d-text">${screen.height.toFixed(1)} cm</div>
            `;
            
            fFront.appendChild(dimH);
            fFront.appendChild(dimV);
            
            // Back Face
            const fBack = document.createElement('div');
            fBack.className = 'face back';
            fBack.style.width = `${sW}px`;
            fBack.style.height = `${sH}px`;
            fBack.style.transform = `rotateY(180deg)`;
            
            // Left Face (Thickness)
            const fLeft = document.createElement('div');
            fLeft.className = 'face left';
            fLeft.style.width = `${sD}px`;
            fLeft.style.height = `${sH}px`;
            fLeft.style.transform = `rotateY(-90deg) translateZ(0px)`;
            fLeft.style.left = `0px`;
            fLeft.style.transformOrigin = 'left center';
            
            // Right Face (Thickness)
            const fRight = document.createElement('div');
            fRight.className = 'face right';
            fRight.style.width = `${sD}px`;
            fRight.style.height = `${sH}px`;
            fRight.style.transform = `rotateY(90deg) translateZ(0px)`;
            fRight.style.left = `${sW - sD}px`;
            fRight.style.transformOrigin = 'right center';
            
            // Top Face (Thickness)
            const fTop = document.createElement('div');
            fTop.className = 'face top';
            fTop.style.width = `${sW}px`;
            fTop.style.height = `${sD}px`;
            fTop.style.transform = `rotateX(90deg) translateZ(0px)`;
            fTop.style.top = `0px`;
            fTop.style.transformOrigin = 'center top';
            
            // Bottom Face (Thickness)
            const fBottom = document.createElement('div');
            fBottom.className = 'face bottom';
            fBottom.style.width = `${sW}px`;
            fBottom.style.height = `${sD}px`;
            fBottom.style.transform = `rotateX(-90deg) translateZ(0px)`;
            fBottom.style.top = `${sH - fBottom.offsetHeight}px`;
            fBottom.style.transformOrigin = 'center bottom';
            // Adjust top positioning because of thickness height
            fBottom.style.top = `${sH - sD}px`;
            
            // Add faces
            box.appendChild(fFront);
            box.appendChild(fBack);
            box.appendChild(fLeft);
            box.appendChild(fRight);
            box.appendChild(fTop);
            box.appendChild(fBottom);
            
            elements.platform3dModel.appendChild(box);

            // Display clearances to walls in 3D removed from this loop to prevent overlapping. Explicit non-overlapping gaps are drawn outside the loop.
        });
        
        // 2.5 Render Speakers in 3D (Layered flat circular discs)
        state.screens.filter(s => s.type === 'speaker').forEach(spk => {
            const spkW3D = spk.width * cmToPx3D;
            const spkD3D = spk.depth * cmToPx3D;
            
            const relativeX = (spk.x - bounds.minX) * cmToPx3D - spkW3D/2;
            const relativeY = (spk.y - bounds.minY) * cmToPx3D - spkW3D/2;
            
            const spkBox = document.createElement('div');
            spkBox.className = `speaker-3d ${spk.id === state.activeScreenId ? 'active' : ''}`;
            spkBox.style.width = `${spkW3D}px`;
            spkBox.style.height = `${spkW3D}px`;
            spkBox.style.left = `${relativeX}px`;
            spkBox.style.top = `${relativeY}px`;
            spkBox.style.transform = `translateZ(2px)`; // raised off dashboard surface
            
            spkBox.addEventListener('click', (e) => {
                e.stopPropagation();
                selectScreen(spk.id);
            });
            
            const rim = document.createElement('div');
            rim.className = 'speaker-3d-rim';
            
            const grill = document.createElement('div');
            grill.className = 'speaker-3d-grill';
            
            const tweeter = document.createElement('div');
            tweeter.className = 'speaker-3d-tweeter';
            tweeter.style.transform = `translateZ(${spkD3D}px)`;
            
            spkBox.appendChild(rim);
            spkBox.appendChild(grill);
            spkBox.appendChild(tweeter);
            
            // Draw a 3D diameter line overlay if showDimensions is active
            if (state.showDimensions) {
                const spkDim = document.createElement('div');
                spkDim.className = 'speaker-dim-3d';
                spkDim.style.width = '100%';
                spkDim.style.height = '100%';
                spkDim.style.top = '0px';
                spkDim.style.left = '0px';
                spkDim.style.transform = `translateZ(${spkD3D + 1}px)`;
                
                const dimLine = document.createElement('div');
                dimLine.className = 'speaker-dim-3d-line';
                dimLine.style.left = '0px';
                dimLine.style.top = '100%';
                dimLine.style.width = `${spkW3D * 1.414}px`;
                dimLine.style.transform = 'rotateZ(-45deg) translateY(-50%)';
                
                const dimText = document.createElement('div');
                dimText.className = 'speaker-dim-3d-text';
                dimText.style.left = '50%';
                dimText.style.top = '50%';
                dimText.textContent = `Ø ${spk.width.toFixed(1)} cm`;
                
                spkDim.appendChild(dimLine);
                spkDim.appendChild(dimText);
                spkBox.appendChild(spkDim);
            }
            
            elements.platform3dModel.appendChild(spkBox);
            
        });
        
        // 3. Render Platform Board dimensions in 3D (Gold/Yellow overlays)
        const boardDimH = document.createElement('div');
        boardDimH.className = 'platform-dim-3d-h';
        boardDimH.innerHTML = `
            <div class="platform-dim-3d-h-line"></div>
            <div class="platform-dim-3d-text">Board: ${bounds.width.toFixed(1)} cm</div>
        `;
        
        const boardDimV = document.createElement('div');
        boardDimV.className = 'platform-dim-3d-v';
        boardDimV.innerHTML = `
            <div class="platform-dim-3d-v-line"></div>
            <div class="platform-dim-3d-text">Board: ${bounds.height.toFixed(1)} cm</div>
        `;
        
        elements.platform3dModel.appendChild(boardDimH);
        elements.platform3dModel.appendChild(boardDimV);
        
        // 4. Render Spacing clear distances in 3D (Emerald Green dashed paths)
        function drawGap3D(startCm, endCm, levelCm, direction, valueCm) {
            const gapDiv = document.createElement('div');
            gapDiv.className = 'gap-3d';
            
            const startPx = (startCm - bounds.minX) * cmToPx3D;
            const endPx = (endCm - bounds.minX) * cmToPx3D;
            const levelPx = (levelCm - bounds.minY) * cmToPx3D;
            
            if (direction === 'h') {
                const width = endPx - startPx;
                gapDiv.style.left = `${startPx}px`;
                gapDiv.style.top = `${levelPx}px`;
                gapDiv.style.width = `${width}px`;
                gapDiv.style.height = `1.5px`;
                gapDiv.style.transform = `translateZ(2px)`; // draw flat on the board
                
                const line = document.createElement('div');
                line.className = 'gap-3d-line-h';
                line.style.width = `100%`;
                line.style.height = `100%`;
                
                const text = document.createElement('div');
                text.className = 'gap-3d-text';
                text.textContent = `${valueCm.toFixed(1)} cm`;
                
                gapDiv.appendChild(line);
                gapDiv.appendChild(text);
            } else {
                const xPx = (startCm - bounds.minX) * cmToPx3D;
                const y1Px = (endCm - bounds.minY) * cmToPx3D;
                const y2Px = (levelCm - bounds.minY) * cmToPx3D;
                const height = y2Px - y1Px;
                
                gapDiv.style.left = `${xPx}px`;
                gapDiv.style.top = `${y1Px}px`;
                gapDiv.style.width = `1.5px`;
                gapDiv.style.height = `${height}px`;
                gapDiv.style.transform = `translateZ(2px)`;
                
                const line = document.createElement('div');
                line.className = 'gap-3d-line-v';
                line.style.width = `100%`;
                line.style.height = `100%`;
                
                const text = document.createElement('div');
                text.className = 'gap-3d-text';
                text.textContent = `${valueCm.toFixed(1)} cm`;
                
                gapDiv.appendChild(line);
                gapDiv.appendChild(text);
            }
            
            elements.platform3dModel.appendChild(gapDiv);
        }
        
        if (state.showDimensions) {
            const clearances3D = calculateClearances(bounds);
            clearances3D.forEach(c => {
                drawGap3D(c.start, c.end, c.level, c.direction, c.value);
            });
        }
        
        apply3DRotation();
    }

    // Apply rotation transforms to the 3D scene box
    function apply3DRotation() {
        elements.scene3d.style.transform = `rotateX(${state.rotation3d.x}deg) rotateZ(${state.rotation3d.z}deg)`;
    }

    // Drag-to-Rotate 3D Scene Controls
    elements.threeDLayer.addEventListener('mousedown', (e) => {
        if (e.target.closest('.screen-3d-box')) return; // Select click priority
        state.isRotating3d = true;
        state.rotateStart3d.x = e.clientX;
        state.rotateStart3d.y = e.clientY;
        elements.threeDLayer.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', (e) => {
        if (!state.isRotating3d) return;
        const deltaX = e.clientX - state.rotateStart3d.x;
        const deltaY = e.clientY - state.rotateStart3d.y;
        
        state.rotation3d.z += deltaX * 0.5; // Drag X rotates around Z axis
        state.rotation3d.x = Math.max(10, Math.min(85, state.rotation3d.x - deltaY * 0.5)); // Drag Y tilts X axis (constrained 10-85deg)
        
        state.rotateStart3d.x = e.clientX;
        state.rotateStart3d.y = e.clientY;
        
        apply3DRotation();
    });

    window.addEventListener('mouseup', () => {
        state.isRotating3d = false;
        elements.threeDLayer.style.cursor = 'default';
    });

    // --- Preset Layout Loaders ---

    elements.view2dBtn.click(); // Initial 2D

    function getPresetConfig(screensList) {
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        
        screensList.forEach(scr => {
            const left = scr.x - scr.width / 2;
            const right = scr.x + scr.width / 2;
            const top = scr.y - scr.height / 2;
            const bottom = scr.y + scr.height / 2;
            
            if (left < minX) minX = left;
            if (right > maxX) maxX = right;
            if (top < minY) minY = top;
            if (bottom > maxY) maxY = bottom;
        });
        
        const gap = 2.0; // gap from screens
        const radius = 5.3; // radius of 10.6 cm speaker
        const offset = radius + gap; // 7.3 cm
        
        const speakers = [
            { id: 'spk-tl', name: 'Speaker Top-Left', label: 'Tweeter TL', width: 10.6, height: 10.6, depth: 2.0, x: minX - offset, y: minY - offset, type: 'speaker' },
            { id: 'spk-tr', name: 'Speaker Top-Right', label: 'Tweeter TR', width: 10.6, height: 10.6, depth: 2.0, x: maxX + offset, y: minY - offset, type: 'speaker' },
            { id: 'spk-bl', name: 'Speaker Bottom-Left', label: 'Tweeter BL', width: 10.6, height: 10.6, depth: 2.0, x: minX - offset, y: maxY + offset, type: 'speaker' },
            { id: 'spk-br', name: 'Speaker Bottom-Right', label: 'Tweeter BR', width: 10.6, height: 10.6, depth: 2.0, x: maxX + offset, y: maxY + offset, type: 'speaker' }
        ];
        
        return [...screensList, ...speakers];
    }

    document.getElementById('preset-default').addEventListener('click', () => {
        const screensList = [
            { id: 'rse-left', name: 'RSE Left', label: 'Rear Seat Left', width: 31.5, height: 18.4, depth: 1.1, x: -35.0, y: -20.0, orientation: 'landscape', type: 'display' },
            { id: 'rse-right', name: 'RSE Right', label: 'Rear Seat Right', width: 31.5, height: 18.4, depth: 1.1, x: 35.0, y: -20.0, orientation: 'landscape', type: 'display' },
            { id: 'cluster', name: 'Cluster', label: 'Instrument Cluster', width: 31.5, height: 13.0, depth: 1.8, x: -35.0, y: 10.0, orientation: 'landscape', type: 'display' },
            { id: 'ivi-display', name: 'IVI Centre Display', label: 'IVI Portrait Display', width: 18.4, height: 31.5, depth: 1.1, x: 0.0, y: 10.0, orientation: 'portrait', type: 'display' },
            { id: 'passenger-display', name: 'Passenger Display', label: 'Passenger Display', width: 31.5, height: 13.0, depth: 1.8, x: 35.0, y: 10.0, orientation: 'landscape', type: 'display' }
        ];
        state.platformPadding = 8.0;
        state.paddingLeft = state.paddingRight = state.paddingTop = state.paddingBottom = 8.0;
        elements.inputPadding.value = 8.0;
        state.screens = getPresetConfig(screensList);
        initSidebarSelectors();
        selectScreen(state.activeScreenId);
    });

    document.getElementById('preset-panoramic').addEventListener('click', () => {
        const screensList = [
            { id: 'rse-left', name: 'RSE Left', label: 'Rear Seat Left', width: 31.5, height: 18.4, depth: 1.1, x: -20.0, y: -25.0, orientation: 'landscape', type: 'display' },
            { id: 'rse-right', name: 'RSE Right', label: 'Rear Seat Right', width: 31.5, height: 18.4, depth: 1.1, x: 20.0, y: -25.0, orientation: 'landscape', type: 'display' },
            { id: 'cluster', name: 'Cluster', label: 'Instrument Cluster', width: 31.5, height: 13.0, depth: 1.8, x: -32.0, y: 10.0, orientation: 'landscape', type: 'display' },
            { id: 'ivi-display', name: 'IVI Centre Display', label: 'IVI Center Infotainment', width: 31.5, height: 18.4, depth: 1.1, x: 0.0, y: 10.0, orientation: 'landscape', type: 'display' },
            { id: 'passenger-display', name: 'Passenger Display', label: 'Passenger Display', width: 31.5, height: 13.0, depth: 1.8, x: 32.0, y: 10.0, orientation: 'landscape', type: 'display' }
        ];
        state.platformPadding = 5.0;
        state.paddingLeft = state.paddingRight = state.paddingTop = state.paddingBottom = 5.0;
        elements.inputPadding.value = 5.0;
        state.screens = getPresetConfig(screensList);
        initSidebarSelectors();
        selectScreen(state.activeScreenId);
    });

    document.getElementById('preset-compact').addEventListener('click', () => {
        const screensList = [
            { id: 'rse-left', name: 'RSE Left', label: 'Rear Seat Left', width: 25.0, height: 15.0, depth: 1.0, x: -25.0, y: -15.0, orientation: 'landscape', type: 'display' },
            { id: 'rse-right', name: 'RSE Right', label: 'Rear Seat Right', width: 25.0, height: 15.0, depth: 1.0, x: 25.0, y: -15.0, orientation: 'landscape', type: 'display' },
            { id: 'cluster', name: 'Cluster', label: 'Instrument Cluster', width: 28.0, height: 11.5, depth: 1.5, x: -28.0, y: 5.0, orientation: 'landscape', type: 'display' },
            { id: 'ivi-display', name: 'IVI Centre Display', label: 'IVI Portrait Display', width: 15.0, height: 26.0, depth: 1.0, x: 0.0, y: 5.0, orientation: 'portrait', type: 'display' },
            { id: 'passenger-display', name: 'Passenger Display', label: 'Passenger Display', width: 28.0, height: 11.5, depth: 1.5, x: 28.0, y: 5.0, orientation: 'landscape', type: 'display' }
        ];
        state.platformPadding = 6.0;
        state.paddingLeft = state.paddingRight = state.paddingTop = state.paddingBottom = 6.0;
        elements.inputPadding.value = 6.0;
        state.screens = getPresetConfig(screensList);
        initSidebarSelectors();
        selectScreen(state.activeScreenId);
    });

    document.getElementById('preset-custom').addEventListener('click', () => {
        state.screens.forEach(screen => {
            screen.x = 0;
            screen.y = 0;
        });
        drawCanvas();
        if (state.viewMode === '3d') render3DModel();
        selectScreen(state.activeScreenId);
    });

    // --- Inputs Event Listeners ---

    // Dimensions
    elements.inputLength.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value) || 5;
        elements.sliderLength.value = val;
        updateActiveScreenDimensions({ width: val });
    });
    
    elements.sliderLength.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        elements.inputLength.value = val;
        updateActiveScreenDimensions({ width: val });
    });

    elements.inputBreadth.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value) || 5;
        updateActiveScreenDimensions({ height: val });
    });

    elements.inputThickness.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value) || 0.1;
        updateActiveScreenDimensions({ depth: val });
    });

    elements.inputOrientation.addEventListener('change', (e) => {
        updateActiveScreenDimensions({ orientation: e.target.value });
    });

    // Positions
    elements.inputPosX.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value) || 0;
        elements.sliderPosX.value = val;
        updateActiveScreenPosition({ x: val });
    });
    
    elements.sliderPosX.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        elements.inputPosX.value = val;
        updateActiveScreenPosition({ x: val });
    });

    elements.inputPosY.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value) || 0;
        elements.sliderPosY.value = val;
        updateActiveScreenPosition({ y: val });
    });
    
    elements.sliderPosY.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        elements.inputPosY.value = val;
        updateActiveScreenPosition({ y: val });
    });

    // Margin padding
    elements.inputPadding.addEventListener('input', (e) => {
        const val = Math.max(2, parseFloat(e.target.value) || 2);
        state.platformPadding = val;
        state.paddingLeft = val;
        state.paddingRight = val;
        state.paddingTop = val;
        state.paddingBottom = val;
        drawCanvas();
        if (state.viewMode === '3d') render3DModel();
    });

    // Draggable borders listeners
    if (elements.borderLeft) {
        elements.borderLeft.addEventListener('mousedown', (e) => startBorderDrag(e, 'left'));
    }
    if (elements.borderRight) {
        elements.borderRight.addEventListener('mousedown', (e) => startBorderDrag(e, 'right'));
    }
    if (elements.borderTop) {
        elements.borderTop.addEventListener('mousedown', (e) => startBorderDrag(e, 'top'));
    }
    if (elements.borderBottom) {
        elements.borderBottom.addEventListener('mousedown', (e) => startBorderDrag(e, 'bottom'));
    }

    // Snap to grid selection
    elements.selectGridSnap.addEventListener('change', (e) => {
        state.gridSnapSize = parseFloat(e.target.value);
    });

    // --- JSON & SVG Import / Export ---

    // Export Layout configuration as JSON
    elements.btnExportJson.addEventListener('click', () => {
        const config = {
            screens: state.screens,
            platformPadding: state.platformPadding,
            paddingLeft: state.paddingLeft,
            paddingRight: state.paddingRight,
            paddingTop: state.paddingTop,
            paddingBottom: state.paddingBottom,
            gridSnapSize: state.gridSnapSize
        };
        
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(config, null, 4));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", "cockpit-layout-config.json");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    });

    // Trigger File Input click
    elements.btnImportJsonTrigger.addEventListener('click', () => {
        elements.btnImportJson.click();
    });

    // Read and parse imported JSON layout configuration
    elements.btnImportJson.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const config = JSON.parse(evt.target.result);
                if (config.screens && Array.isArray(config.screens)) {
                    state.screens = config.screens.map(device => {
                        if (!device.type) {
                            device.type = device.id.startsWith('spk') ? 'speaker' : 'display';
                        }
                        return device;
                    });
                    state.platformPadding = config.platformPadding || 8.0;
                    state.paddingLeft = config.paddingLeft !== undefined ? config.paddingLeft : state.platformPadding;
                    state.paddingRight = config.paddingRight !== undefined ? config.paddingRight : state.platformPadding;
                    state.paddingTop = config.paddingTop !== undefined ? config.paddingTop : state.platformPadding;
                    state.paddingBottom = config.paddingBottom !== undefined ? config.paddingBottom : state.platformPadding;
                    state.gridSnapSize = config.gridSnapSize !== undefined ? config.gridSnapSize : 5.0;
                    
                    // Update inputs
                    elements.inputPadding.value = state.platformPadding;
                    elements.selectGridSnap.value = state.gridSnapSize;
                    
                    initSidebarSelectors();
                    selectScreen(state.activeScreenId);
                    alert("Cockpit layout parameters imported successfully!");
                } else {
                    alert("Invalid JSON format: missing screens list.");
                }
            } catch (err) {
                alert("Error parsing file: " + err.message);
            }
        };
        reader.readAsText(file);
        // Clear value to allow re-uploading same file
        e.target.value = '';
    });

    // Helper to embed stylesheet rules inside a cloned SVG for standalone styling
    function embedStylesInSvgClone(svgClone) {
        const styleElement = document.createElementNS('http://www.w3.org/2000/svg', 'style');
        let cssText = '';
        try {
            for (let i = 0; i < document.styleSheets.length; i++) {
                const sheet = document.styleSheets[i];
                // Avoid CORS issues with foreign domains by matching local origin
                if (sheet.href && !sheet.href.startsWith(window.location.origin)) continue;
                for (let j = 0; j < sheet.cssRules.length; j++) {
                    cssText += sheet.cssRules[j].cssText + '\n';
                }
            }
        } catch (err) {
            console.warn("Could not read stylesheet rules dynamically for export:", err);
        }
        styleElement.textContent = cssText;
        
        let defs = svgClone.querySelector('defs');
        if (!defs) {
            defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            svgClone.insertBefore(defs, svgClone.firstChild);
        }
        defs.appendChild(styleElement);
    }

    // Helper to dynamically center and crop the SVG clone around the platform board boundary (plus margin)
    function prepareSvgCloneForExport(svgClone) {
        // Reset transform group to standard center translate(500, 300) with scale 1.0
        const transformGroup = svgClone.getElementById('transform-group');
        if (transformGroup) {
            transformGroup.setAttribute('transform', 'translate(500, 300) scale(1.0)');
        }
        
        // Calculate bounds in SVG root pixel space
        const bounds = getPlatformBoundingBox(); // bounds in CM
        const left = 500 + cmToPx(bounds.minX);
        const top = 300 + cmToPx(bounds.minY);
        const w = cmToPx(bounds.width);
        const h = cmToPx(bounds.height);
        
        // Add 15 cm margin on each side (15 * 8 = 120 pixels)
        const marginPx = cmToPx(15.0); // 120px
        const exportLeft = left - marginPx;
        const exportTop = top - marginPx;
        const exportWidth = w + (marginPx * 2);
        const exportHeight = h + (marginPx * 2);
        
        // Set viewBox on the cloned SVG to crop it perfectly around the board
        svgClone.setAttribute('viewBox', `${exportLeft} ${exportTop} ${exportWidth} ${exportHeight}`);
        
        // Update grid rect to cover the new viewBox exactly
        const gridRect = svgClone.querySelector('#grid-group rect');
        if (gridRect) {
            gridRect.setAttribute('x', exportLeft);
            gridRect.setAttribute('y', exportTop);
            gridRect.setAttribute('width', exportWidth);
            gridRect.setAttribute('height', exportHeight);
        }
        
        return {
            width: exportWidth,
            height: exportHeight
        };
    }

    // Export Blueprint CAD drawing as standalone Vector SVG
    elements.btnExportSvg.addEventListener('click', () => {
        // Clone the SVG node to make adjustments without altering active UI canvas
        const svgClone = elements.canvas.cloneNode(true);
        svgClone.style.background = '#090c15';
        
        // Prepare viewbox and transform for export (extents of board)
        prepareSvgCloneForExport(svgClone);
        
        // Embed styles so that the standalone SVG displays correctly
        embedStylesInSvgClone(svgClone);
        
        // Convert to XML string
        const serializer = new XMLSerializer();
        let svgString = serializer.serializeToString(svgClone);
        
        // Wrap XML schema elements if missing
        if (!svgString.match(/^<svg[^>]+xmlns="http\:\/\/www\.w3\.org\/2000\/svg"/)) {
            svgString = svgString.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
        }
        
        const blob = new Blob([svgString], {type: 'image/svg+xml;charset=utf-8'});
        const URL = window.URL || window.webkitURL || window;
        const blobURL = URL.createObjectURL(blob);
        
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", blobURL);
        downloadAnchor.setAttribute("download", "cockpit-blueprint-layout.svg");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    });

    // Export Blueprint CAD drawing as standalone JPEG
    if (elements.btnExportJpeg) {
        elements.btnExportJpeg.addEventListener('click', () => {
            const svgClone = elements.canvas.cloneNode(true);
            svgClone.style.background = '#090c15';
            
            // Prepare viewbox and transform for export (extents of board)
            const dims = prepareSvgCloneForExport(svgClone);
            
            // Embed styles so it renders correctly onto the canvas
            embedStylesInSvgClone(svgClone);
            
            const serializer = new XMLSerializer();
            let svgString = serializer.serializeToString(svgClone);
            if (!svgString.match(/^<svg[^>]+xmlns="http\:\/\/www\.w3\.org\/2000\/svg"/)) {
                svgString = svgString.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
            }
            
            const blob = new Blob([svgString], {type: 'image/svg+xml;charset=utf-8'});
            const URL = window.URL || window.webkitURL || window;
            const blobURL = URL.createObjectURL(blob);
            
            const img = new Image();
            img.onload = function() {
                const scaleFactor = 4; // 4x scaling for crisp, Ultra-HD exports
                const canvas = document.createElement('canvas');
                canvas.width = dims.width * scaleFactor;
                canvas.height = dims.height * scaleFactor;
                const ctx = canvas.getContext('2d');
                
                // Draw background color (since JPEG doesn't support transparency)
                ctx.fillStyle = '#090c15';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                // Draw the SVG image scaled up to fit the 4x high-res canvas
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                try {
                    const jpegURL = canvas.toDataURL('image/jpeg', 0.95);
                    
                    const downloadAnchor = document.createElement('a');
                    downloadAnchor.setAttribute("href", jpegURL);
                    downloadAnchor.setAttribute("download", "cockpit-blueprint-layout.jpg");
                    document.body.appendChild(downloadAnchor);
                    downloadAnchor.click();
                    downloadAnchor.remove();
                } catch (e) {
                    alert("Failed to export JPEG: " + e.message);
                }
                
                URL.revokeObjectURL(blobURL);
            };
            
            img.onerror = function() {
                alert("Failed to render SVG image for JPEG conversion.");
                URL.revokeObjectURL(blobURL);
            };
            
            img.src = blobURL;
        });
    }

    // Sidebar collapse toggle listener
    if (elements.sidebarToggle) {
        elements.sidebarToggle.addEventListener('click', () => {
            elements.appContainer.classList.toggle('sidebar-collapsed');
            // Re-render canvas and 3D model after layout transition completes
            setTimeout(() => {
                drawCanvas();
                if (state.viewMode === '3d') {
                    render3DModel();
                }
            }, 300); // matches the 0.3s CSS transition time
        });
    }

    // --- Initial Setup Execution ---
    elements.threeDLayer.classList.toggle('show-dimensions', state.showDimensions); // apply default
    drawGrid();
    initSidebarSelectors();
    selectScreen(state.activeScreenId);
});
