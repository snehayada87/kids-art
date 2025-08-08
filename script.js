class ArtStudio {
    constructor() {
        // Initialize canvas and context
        this.canvas = document.getElementById('drawingCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.isDrawing = false;
        this.currentSize = 5;
        this.currentColor = '#000000';
        this.brushType = 'normal';
        this.stampMode = false;
        this.selectedStamp = '';
        this.rainbowHue = 0;
        this.currentFlagContinent = 'easy';
        
        // Initialize
        this.setupCanvas();
        this.setupEventListeners();
        this.loadGallery();
        
        // Load initial templates
        setTimeout(() => {
            this.showTemplates('animals');
        }, 200);
    }
    
    setupCanvas() {
        this.canvas.width = 800;
        this.canvas.height = 400;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    setupEventListeners() {
        // Canvas events
        this.canvas.addEventListener('mousedown', this.startDrawing.bind(this));
        this.canvas.addEventListener('mousemove', this.draw.bind(this));
        this.canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
        
        // Tool events
        document.getElementById('brushSize').addEventListener('input', (e) => {
            this.currentSize = e.target.value;
            document.getElementById('brushSizeDisplay').textContent = e.target.value + 'px';
        });
        
        document.getElementById('brushType').addEventListener('change', (e) => {
            this.brushType = e.target.value;
            console.log('Brush type changed to:', this.brushType);
        });
        
        document.querySelectorAll('.color-option').forEach(color => {
            color.addEventListener('click', (e) => {
                document.querySelectorAll('.color-option').forEach(c => c.classList.remove('active'));
                e.target.classList.add('active');
                this.currentColor = e.target.dataset.color;
            });
        });
        
        // Search functionality removed
        
        // Template tabs with proper timing
        setTimeout(() => {
            const templateTabs = document.querySelectorAll('.template-tab');
            console.log('Setting up', templateTabs.length, 'template tabs');
            templateTabs.forEach(tab => {
                tab.addEventListener('click', (e) => {
                    document.querySelectorAll('.template-tab').forEach(t => t.classList.remove('active'));
                    e.target.classList.add('active');
                    const category = e.target.getAttribute('data-category');
                    this.showTemplates(category);
                });
            });
            
            // Continent tabs for flags
            const continentTabs = document.querySelectorAll('.continent-tab');
            console.log('Setting up', continentTabs.length, 'continent tabs');
            continentTabs.forEach(tab => {
                tab.addEventListener('click', (e) => {
                    document.querySelectorAll('.continent-tab').forEach(t => t.classList.remove('active'));
                    e.target.classList.add('active');
                    const continent = e.target.getAttribute('data-continent');
                    this.currentFlagContinent = continent;
                    this.showFlagsByContinent(continent);
                });
            });
        }, 100);
        
        // Clear and save buttons
        document.getElementById('clearBtn').addEventListener('click', this.clearCanvas.bind(this));
        document.getElementById('saveBtn').addEventListener('click', this.saveDrawing.bind(this));
    }
    
    startDrawing(e) {
        this.isDrawing = true;
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        if (this.stampMode && this.selectedStamp) {
            this.placeStamp(x, y);
        } else {
            this.ctx.beginPath();
            this.ctx.moveTo(x, y);
        }
    }
    
    draw(e) {
        if (!this.isDrawing || this.stampMode) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        this.ctx.lineWidth = this.currentSize;
        
        // Apply different brush effects based on brush type
        switch (this.brushType) {
            case 'rainbow':
                this.drawRainbow(x, y);
                break;
            case 'sparkle':
                this.drawSparkle(x, y);
                break;
            case 'pattern':
                this.drawPattern(x, y);
                break;
            default: // normal
                this.ctx.strokeStyle = this.currentColor;
                this.ctx.lineTo(x, y);
                this.ctx.stroke();
                break;
        }
    }
    
    drawRainbow(x, y) {
        const rainbowColors = ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3'];
        const colorIndex = Math.floor(Date.now() / 100) % rainbowColors.length;
        this.ctx.strokeStyle = rainbowColors[colorIndex];
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
    }
    
    drawSparkle(x, y) {
        // Draw normal stroke
        this.ctx.strokeStyle = this.currentColor;
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
        
        // Add sparkle effect
        if (Math.random() < 0.3) { // 30% chance for sparkles
            for (let i = 0; i < 3; i++) {
                const sparkleX = x + (Math.random() - 0.5) * this.currentSize * 2;
                const sparkleY = y + (Math.random() - 0.5) * this.currentSize * 2;
                const sparkleSize = Math.random() * 3 + 1;
                
                this.ctx.fillStyle = '#FFD700'; // Gold sparkles
                this.ctx.fillRect(sparkleX, sparkleY, sparkleSize, sparkleSize);
            }
        }
    }
    
    drawPattern(x, y) {
        // Create a dotted pattern effect
        const patternSize = this.currentSize;
        for (let i = 0; i < patternSize; i += 3) {
            this.ctx.fillStyle = this.currentColor;
            this.ctx.fillRect(x + i - patternSize/2, y - patternSize/2, 2, 2);
            this.ctx.fillRect(x - patternSize/2, y + i - patternSize/2, 2, 2);
        }
    }
    
    stopDrawing() {
        this.isDrawing = false;
    }
    
    clearCanvas() {
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    // Search functionality removed
    
    setReference(imageUrl) {
        const refDiv = document.getElementById('referenceContainer');
        refDiv.innerHTML = `<img src="${imageUrl}" alt="Reference" style="max-width: 100%; height: auto;">`;
    }
    
    resetReferenceArea() {
        const refDiv = document.getElementById('referenceContainer');
        refDiv.innerHTML = `<p>Select a template above to start drawing!</p>`;
    }
    
    showTemplates(category) {
        console.log('Showing templates for:', category);
        const templateGrid = document.getElementById('templateGrid');
        const flagsInfo = document.getElementById('flagsInfo');
        
        if (!templateGrid) {
            console.error('Template grid not found');
            return;
        }
        
        // Clear the reference picture when switching categories
        this.resetReferenceArea();
        
        templateGrid.innerHTML = '';
        
        // Special handling for flags category
        if (category === 'flags') {
            if (flagsInfo) flagsInfo.classList.remove('hidden');
            this.showFlagsByContinent(this.currentFlagContinent);
            return;
        } else {
            if (flagsInfo) flagsInfo.classList.add('hidden');
        }
        
        const templates = this.getTemplates(category);
        console.log('Found', templates.length, 'templates');
        
        templates.forEach(template => {
            const templateItem = document.createElement('div');
            templateItem.className = 'template-item';
            
            const canvas = document.createElement('canvas');
            canvas.width = 100;
            canvas.height = 100;
            const ctx = canvas.getContext('2d');
            
            this.drawTemplate(ctx, template.steps, 100, 100);
            
            const label = document.createElement('div');
            label.className = 'template-label';
            label.textContent = template.name;
            
            templateItem.appendChild(canvas);
            templateItem.appendChild(label);
            
            templateItem.addEventListener('click', () => {
                this.setTemplateAsReference(template, canvas.toDataURL());
            });
            
            templateGrid.appendChild(templateItem);
        });
    }
    
    showFlagsByContinent(continent) {
        console.log('Showing flags for continent:', continent);
        const templateGrid = document.getElementById('templateGrid');
        const continentInfo = document.getElementById('continentInfo');
        
        if (!templateGrid) {
            console.error('Template grid not found');
            return;
        }
        
        templateGrid.innerHTML = '';
        
        // Get flags from internal function
        const flags = this.getFlagsByContinent(continent);
        console.log('Found', flags.length, 'flags for', continent);
        
        // Update continent description
        const descriptions = {
            'easy': 'Start with these simple flags to learn basic shapes and colors!',
            'europe': 'Explore European flags with their crosses, stripes, and historic designs.',
            'asia': 'Discover Asian flags featuring stars, circles, and unique symbols.',
            'americas': 'Draw flags from North and South America with stars, eagles, and nature symbols.',
            'africa': 'Learn about African flags with their bold colors and meaningful symbols.',
            'oceania': 'Practice flags from Australia, New Zealand and Pacific island nations.'
        };
        
        if (continentInfo) {
            const descElement = continentInfo.querySelector('.continent-description p');
            if (descElement) {
                descElement.textContent = descriptions[continent] || '';
            }
        }
        
        flags.forEach(flag => {
            const templateItem = document.createElement('div');
            templateItem.className = 'template-item';
            
            const canvas = document.createElement('canvas');
            canvas.width = 100;
            canvas.height = 100;
            const ctx = canvas.getContext('2d');
            
            this.drawTemplate(ctx, flag.steps, 100, 100);
            
            const label = document.createElement('div');
            label.className = 'template-label';
            label.textContent = flag.name;
            
            templateItem.appendChild(canvas);
            templateItem.appendChild(label);
            
            templateItem.addEventListener('click', () => {
                this.setTemplateAsReference(flag, canvas.toDataURL());
            });
            
            templateGrid.appendChild(templateItem);
        });
    }
    
    getTemplates(category) {
        const templates = {
            animals: [
                {
                    name: 'Cat',
                    steps: [
                        {type: 'circle', x: 50, y: 40, radius: 20, stroke: true},
                        {type: 'circle', x: 40, y: 30, radius: 8, stroke: true},
                        {type: 'circle', x: 60, y: 30, radius: 8, stroke: true},
                        {type: 'circle', x: 45, y: 45, radius: 2, fill: true},
                        {type: 'circle', x: 55, y: 45, radius: 2, fill: true}
                    ]
                },
                {
                    name: 'Dog',
                    steps: [
                        {type: 'circle', x: 50, y: 50, radius: 25, stroke: true},
                        {type: 'circle', x: 40, y: 40, radius: 6, stroke: true},
                        {type: 'circle', x: 60, y: 40, radius: 6, stroke: true},
                        {type: 'circle', x: 50, y: 60, radius: 4, fill: true}
                    ]
                }
            ],
            shapes: [
                {
                    name: 'House',
                    steps: [
                        {type: 'rect', x: 25, y: 40, w: 50, h: 40, stroke: true},
                        {type: 'triangle', x1: 25, y1: 40, x2: 75, y2: 40, x3: 50, y3: 20},
                        {type: 'rect', x: 40, y: 55, w: 15, h: 25, stroke: true}
                    ]
                },
                {
                    name: 'Star',
                    steps: [
                        {type: 'text', x: 50, y: 60, text: '⭐', size: 40}
                    ]
                }
            ],
            nature: [
                {
                    name: 'Tree',
                    steps: [
                        {type: 'rect', x: 45, y: 50, w: 10, h: 30, fill: true, color: '#8B4513'},
                        {type: 'circle', x: 50, y: 40, radius: 20, fill: true, color: '#228B22'},
                        {type: 'circle', x: 50, y: 40, radius: 20, stroke: true, color: '#006400'}
                    ]
                },
                {
                    name: 'Flower',
                    steps: [
                        {type: 'circle', x: 50, y: 40, radius: 15, fill: true, color: '#FF69B4'},
                        {type: 'circle', x: 35, y: 40, radius: 10, fill: true, color: '#FF1493'},
                        {type: 'circle', x: 65, y: 40, radius: 10, fill: true, color: '#FF1493'},
                        {type: 'circle', x: 50, y: 25, radius: 10, fill: true, color: '#FF1493'},
                        {type: 'circle', x: 50, y: 55, radius: 10, fill: true, color: '#FF1493'},
                        {type: 'circle', x: 50, y: 40, radius: 5, fill: true, color: '#FFFF00'},
                        {type: 'rect', x: 48, y: 55, w: 4, h: 25, fill: true, color: '#228B22'}
                    ]
                },
                {
                    name: 'Sun',
                    steps: [
                        {type: 'circle', x: 50, y: 50, radius: 20, fill: true, color: '#FFD700'},
                        {type: 'text', x: 20, y: 30, text: '/', size: 20, color: '#FFA500'},
                        {type: 'text', x: 75, y: 30, text: '\\', size: 20, color: '#FFA500'},
                        {type: 'text', x: 20, y: 75, text: '\\', size: 20, color: '#FFA500'},
                        {type: 'text', x: 75, y: 75, text: '/', size: 20, color: '#FFA500'},
                        {type: 'text', x: 50, y: 15, text: '|', size: 20, color: '#FFA500'},
                        {type: 'text', x: 50, y: 90, text: '|', size: 20, color: '#FFA500'},
                        {type: 'text', x: 15, y: 55, text: '—', size: 20, color: '#FFA500'},
                        {type: 'text', x: 85, y: 55, text: '—', size: 20, color: '#FFA500'}
                    ]
                },
                {
                    name: 'Mountain',
                    steps: [
                        {type: 'triangle', x1: 20, y1: 70, x2: 50, y2: 20, x3: 80, y3: 70, fill: true, color: '#8B7355'},
                        {type: 'triangle', x1: 20, y1: 70, x2: 50, y2: 20, x3: 80, y3: 70, stroke: true, color: '#654321'},
                        {type: 'triangle', x1: 40, y1: 20, x2: 60, y2: 20, x3: 50, y3: 30, fill: true, color: 'white'}
                    ]
                }
            ],
            objects: [
                {
                    name: 'Car',
                    steps: [
                        {type: 'rect', x: 20, y: 40, w: 60, h: 25, fill: true, color: '#FF0000'},
                        {type: 'rect', x: 30, y: 30, w: 25, h: 15, fill: true, color: '#87CEEB'},
                        {type: 'circle', x: 35, y: 70, radius: 8, fill: true, color: '#000000'},
                        {type: 'circle', x: 65, y: 70, radius: 8, fill: true, color: '#000000'},
                        {type: 'rect', x: 20, y: 40, w: 60, h: 25, stroke: true, color: '#000000'}
                    ]
                },
                {
                    name: 'Ball',
                    steps: [
                        {type: 'circle', x: 50, y: 50, radius: 25, fill: true, color: '#FF4500'},
                        {type: 'circle', x: 50, y: 50, radius: 25, stroke: true, color: '#000000'},
                        {type: 'line', x1: 25, y1: 50, x2: 75, y2: 50, color: '#000000'},
                        {type: 'line', x1: 50, y1: 25, x2: 50, y2: 75, color: '#000000'}
                    ]
                },
                {
                    name: 'Cup',
                    steps: [
                        {type: 'rect', x: 35, y: 35, w: 30, h: 35, fill: true, color: '#FFFFFF'},
                        {type: 'rect', x: 35, y: 35, w: 30, h: 35, stroke: true, color: '#000000'},
                        {type: 'rect', x: 65, y: 45, w: 10, h: 15, stroke: true, color: '#000000'}
                    ]
                }
            ],
            fantasy: [
                {
                    name: 'Castle',
                    steps: [
                        {type: 'rect', x: 30, y: 40, w: 40, h: 40, fill: true, color: '#D3D3D3'},
                        {type: 'rect', x: 25, y: 30, w: 10, h: 50, fill: true, color: '#D3D3D3'},
                        {type: 'rect', x: 65, y: 30, w: 10, h: 50, fill: true, color: '#D3D3D3'},
                        {type: 'triangle', x1: 25, y1: 30, x2: 35, y2: 30, x3: 30, y3: 20, fill: true, color: '#FF0000'},
                        {type: 'triangle', x1: 65, y1: 30, x2: 75, y2: 30, x3: 70, y3: 20, fill: true, color: '#FF0000'},
                        {type: 'rect', x: 45, y: 60, w: 10, h: 20, fill: true, color: '#8B4513'}
                    ]
                },
                {
                    name: 'Rainbow',
                    steps: [
                        {type: 'arc', x: 50, y: 70, radius: 35, startAngle: 0, endAngle: Math.PI, stroke: true, color: '#FF0000', lineWidth: 4},
                        {type: 'arc', x: 50, y: 70, radius: 30, startAngle: 0, endAngle: Math.PI, stroke: true, color: '#FFA500', lineWidth: 4},
                        {type: 'arc', x: 50, y: 70, radius: 25, startAngle: 0, endAngle: Math.PI, stroke: true, color: '#FFFF00', lineWidth: 4},
                        {type: 'arc', x: 50, y: 70, radius: 20, startAngle: 0, endAngle: Math.PI, stroke: true, color: '#00FF00', lineWidth: 4},
                        {type: 'arc', x: 50, y: 70, radius: 15, startAngle: 0, endAngle: Math.PI, stroke: true, color: '#0000FF', lineWidth: 4}
                    ]
                },
                {
                    name: 'Dragon',
                    steps: [
                        {type: 'circle', x: 60, y: 40, radius: 15, fill: true, color: '#228B22'},
                        {type: 'circle', x: 40, y: 50, radius: 20, fill: true, color: '#32CD32'},
                        {type: 'circle', x: 55, y: 35, radius: 3, fill: true, color: '#FF0000'},
                        {type: 'circle', x: 65, y: 35, radius: 3, fill: true, color: '#FF0000'},
                        {type: 'triangle', x1: 50, y1: 25, x2: 55, y2: 35, x3: 60, y3: 25, fill: true, color: '#8B0000'},
                        {type: 'triangle', x1: 65, y1: 25, x2: 70, y2: 35, x3: 75, y3: 25, fill: true, color: '#8B0000'}
                    ]
                }
            ],
            creative: [
                {
                    name: 'Heart',
                    steps: [
                        {type: 'text', x: 50, y: 60, text: '❤️', size: 50}
                    ]
                },
                {
                    name: 'Music Note',
                    steps: [
                        {type: 'text', x: 50, y: 60, text: '♪', size: 50, color: '#4B0082'}
                    ]
                },
                {
                    name: 'Smiley',
                    steps: [
                        {type: 'circle', x: 50, y: 50, radius: 25, fill: true, color: '#FFD700'},
                        {type: 'circle', x: 40, y: 40, radius: 4, fill: true, color: '#000000'},
                        {type: 'circle', x: 60, y: 40, radius: 4, fill: true, color: '#000000'},
                        {type: 'arc', x: 50, y: 55, radius: 12, startAngle: 0, endAngle: Math.PI, stroke: true, color: '#000000', lineWidth: 3}
                    ]
                }
            ]

        };
        
        return templates[category] || [];
    }
    
    getFlagsByContinent(continent) {
        const flagTemplates = [
            // EASY FLAGS (Simple shapes and colors)
            {
                name: 'Japan',
                continent: 'easy',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true, fill: true, color: 'white'},
                    {type: 'circle', x: 50, y: 50, radius: 18, fill: true, color: '#BC002D'}
                ]
            },
            {
                name: 'Poland',
                continent: 'easy',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 30, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 50, w: 80, h: 30, fill: true, color: '#DC143C'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Indonesia',
                continent: 'easy',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 30, fill: true, color: '#CE1126'},
                    {type: 'rect', x: 10, y: 50, w: 80, h: 30, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Monaco',
                continent: 'easy',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 30, fill: true, color: '#CE1126'},
                    {type: 'rect', x: 10, y: 50, w: 80, h: 30, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Netherlands',
                continent: 'easy',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#AE1C28'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#21468B'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Bangladesh',
                continent: 'easy',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#006A4E'},
                    {type: 'circle', x: 45, y: 50, radius: 18, fill: true, color: '#F42A41'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Libya',
                continent: 'easy',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#E70013'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: '#000000'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#239E46'},
                    {type: 'text', x: 50, y: 55, text: '☾★', color: 'white', size: 14},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            
            // EUROPE
            {
                name: 'France',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 27, h: 60, fill: true, color: '#002395'},
                    {type: 'rect', x: 37, y: 20, w: 26, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 63, y: 20, w: 27, h: 60, fill: true, color: '#ED2939'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Germany',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#000000'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: '#DD0000'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#FFCE00'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Italy',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 27, h: 60, fill: true, color: '#009246'},
                    {type: 'rect', x: 37, y: 20, w: 26, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 63, y: 20, w: 27, h: 60, fill: true, color: '#CE2B37'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Spain',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 15, fill: true, color: '#AA151B'},
                    {type: 'rect', x: 10, y: 35, w: 80, h: 30, fill: true, color: '#F1BF00'},
                    {type: 'rect', x: 10, y: 65, w: 80, h: 15, fill: true, color: '#AA151B'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'UK',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#012169'},
                    {type: 'rect', x: 47, y: 20, w: 6, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 47, w: 80, h: 6, fill: true, color: 'white'},
                    {type: 'rect', x: 48, y: 20, w: 4, h: 60, fill: true, color: '#C8102E'},
                    {type: 'rect', x: 10, y: 48, w: 80, h: 4, fill: true, color: '#C8102E'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Belgium',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 27, h: 60, fill: true, color: '#000000'},
                    {type: 'rect', x: 37, y: 20, w: 26, h: 60, fill: true, color: '#FDDA24'},
                    {type: 'rect', x: 63, y: 20, w: 27, h: 60, fill: true, color: '#EF3340'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Austria',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#ED2939'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#ED2939'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Switzerland',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#DA020E'},
                    {type: 'rect', x: 47, y: 35, w: 6, h: 30, fill: true, color: 'white'},
                    {type: 'rect', x: 35, y: 47, w: 30, h: 6, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Norway',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#EF2B2D'},
                    {type: 'rect', x: 30, y: 20, w: 8, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 44, w: 80, h: 8, fill: true, color: 'white'},
                    {type: 'rect', x: 32, y: 20, w: 4, h: 60, fill: true, color: '#002868'},
                    {type: 'rect', x: 10, y: 46, w: 80, h: 4, fill: true, color: '#002868'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Sweden',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#006AA7'},
                    {type: 'rect', x: 30, y: 20, w: 8, h: 60, fill: true, color: '#FECC00'},
                    {type: 'rect', x: 10, y: 44, w: 80, h: 8, fill: true, color: '#FECC00'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Denmark',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#C8102E'},
                    {type: 'rect', x: 30, y: 20, w: 8, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 44, w: 80, h: 8, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Finland',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 30, y: 20, w: 8, h: 60, fill: true, color: '#003580'},
                    {type: 'rect', x: 10, y: 44, w: 80, h: 8, fill: true, color: '#003580'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Ireland',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 27, h: 60, fill: true, color: '#169B62'},
                    {type: 'rect', x: 37, y: 20, w: 26, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 63, y: 20, w: 27, h: 60, fill: true, color: '#FF883E'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Portugal',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 32, h: 60, fill: true, color: '#046A38'},
                    {type: 'rect', x: 42, y: 20, w: 48, h: 60, fill: true, color: '#DA020E'},
                    {type: 'text', x: 42, y: 55, text: '🛡', color: '#FFD700', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Greece',
                continent: 'europe',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 7, fill: true, color: '#0D5EAF'},
                    {type: 'rect', x: 10, y: 27, w: 80, h: 6, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 33, w: 80, h: 7, fill: true, color: '#0D5EAF'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 6, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 46, w: 80, h: 7, fill: true, color: '#0D5EAF'},
                    {type: 'rect', x: 10, y: 20, w: 32, h: 34, fill: true, color: '#0D5EAF'},
                    {type: 'rect', x: 26, y: 20, w: 4, h: 34, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 35, w: 32, h: 4, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            
            // ASIA
            {
                name: 'China',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#DE2910'},
                    {type: 'text', x: 25, y: 40, text: '★', color: '#FFDE00', size: 16},
                    {type: 'text', x: 35, y: 30, text: '★', color: '#FFDE00', size: 8},
                    {type: 'text', x: 40, y: 40, text: '★', color: '#FFDE00', size: 8},
                    {type: 'text', x: 40, y: 50, text: '★', color: '#FFDE00', size: 8},
                    {type: 'text', x: 35, y: 55, text: '★', color: '#FFDE00', size: 8},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'India',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#FF9933'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#138808'},
                    {type: 'circle', x: 50, y: 50, radius: 8, stroke: true, color: '#000080'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'South Korea',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: 'white'},
                    {type: 'circle', x: 50, y: 50, radius: 12, fill: true, color: '#CD2E3A'},
                    {type: 'circle', x: 50, y: 50, radius: 6, fill: true, color: '#0047A0'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Thailand',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 8, fill: true, color: '#A51931'},
                    {type: 'rect', x: 10, y: 28, w: 80, h: 6, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 34, w: 80, h: 12, fill: true, color: '#2E2A4F'},
                    {type: 'rect', x: 10, y: 46, w: 80, h: 6, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 52, w: 80, h: 8, fill: true, color: '#A51931'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Singapore',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 30, fill: true, color: '#ED2939'},
                    {type: 'rect', x: 10, y: 50, w: 80, h: 30, fill: true, color: 'white'},
                    {type: 'text', x: 25, y: 40, text: '☾★★★★★', color: 'white', size: 8},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Malaysia',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 4, fill: true, color: '#CC0001'},
                    {type: 'rect', x: 10, y: 24, w: 80, h: 4, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 28, w: 80, h: 4, fill: true, color: '#CC0001'},
                    {type: 'rect', x: 10, y: 32, w: 80, h: 4, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 36, w: 80, h: 4, fill: true, color: '#CC0001'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 4, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 44, w: 80, h: 4, fill: true, color: '#CC0001'},
                    {type: 'rect', x: 10, y: 20, w: 48, h: 32, fill: true, color: '#010066'},
                    {type: 'text', x: 30, y: 35, text: '☾★', color: '#FFCC00', size: 12},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Vietnam',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#DA020E'},
                    {type: 'text', x: 50, y: 55, text: '★', color: '#FFFF00', size: 20},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Indonesia',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 30, fill: true, color: '#CE1126'},
                    {type: 'rect', x: 10, y: 50, w: 80, h: 30, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Philippines',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 30, fill: true, color: '#0038A8'},
                    {type: 'rect', x: 10, y: 50, w: 80, h: 30, fill: true, color: '#CE1126'},
                    {type: 'rect', x: 10, y: 20, w: 40, h: 40, fill: true, color: 'white'},
                    {type: 'text', x: 30, y: 45, text: '☀★★★', color: '#FCD116', size: 10},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Taiwan',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#FE0000'},
                    {type: 'rect', x: 10, y: 20, w: 40, h: 30, fill: true, color: '#000095'},
                    {type: 'text', x: 30, y: 35, text: '☀', color: 'white', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Pakistan',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 20, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 30, y: 20, w: 60, h: 60, fill: true, color: '#01411C'},
                    {type: 'text', x: 55, y: 45, text: '☾★', color: 'white', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Iran',
                continent: 'asia',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#239F40'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#DA0000'},
                    {type: 'text', x: 50, y: 55, text: '☪', color: '#DA0000', size: 14},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            
            // AMERICAS
            {
                name: 'USA',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 20, w: 32, h: 30, fill: true, color: '#002868'},
                    {type: 'rect', x: 10, y: 55, w: 80, h: 5, fill: true, color: '#BF0A30'},
                    {type: 'rect', x: 10, y: 65, w: 80, h: 5, fill: true, color: '#BF0A30'},
                    {type: 'text', x: 26, y: 35, text: '★★★', color: 'white', size: 12}
                ]
            },
            {
                name: 'Canada',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 24, h: 60, fill: true, color: '#FF0000'},
                    {type: 'rect', x: 34, y: 20, w: 32, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 66, y: 20, w: 24, h: 60, fill: true, color: '#FF0000'},
                    {type: 'text', x: 50, y: 55, text: '🍁', color: '#FF0000', size: 20},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Brazil',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#009739'},
                    {type: 'diamond', x: 50, y: 50, w: 60, h: 40, fill: true, color: '#FEDD00'},
                    {type: 'circle', x: 50, y: 50, radius: 12, fill: true, color: '#012169'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Mexico',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 27, h: 60, fill: true, color: '#006847'},
                    {type: 'rect', x: 37, y: 20, w: 26, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 63, y: 20, w: 27, h: 60, fill: true, color: '#CE1126'},
                    {type: 'text', x: 50, y: 55, text: '🦅', color: '#8B4513', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Argentina',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#74ACDF'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#74ACDF'},
                    {type: 'text', x: 50, y: 55, text: '☀', color: '#FCDD09', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Chile',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 30, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 50, w: 80, h: 30, fill: true, color: '#DA020E'},
                    {type: 'rect', x: 10, y: 20, w: 32, h: 30, fill: true, color: '#0039A6'},
                    {type: 'text', x: 26, y: 40, text: '★', color: 'white', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Colombia',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 30, fill: true, color: '#FCDD09'},
                    {type: 'rect', x: 10, y: 50, w: 80, h: 15, fill: true, color: '#003893'},
                    {type: 'rect', x: 10, y: 65, w: 80, h: 15, fill: true, color: '#CE1126'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Peru',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 27, h: 60, fill: true, color: '#D91023'},
                    {type: 'rect', x: 37, y: 20, w: 26, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 63, y: 20, w: 27, h: 60, fill: true, color: '#D91023'},
                    {type: 'text', x: 50, y: 55, text: '🛡', color: '#8B4513', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Venezuela',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#FCDD09'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: '#003893'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#CE1126'},
                    {type: 'text', x: 45, y: 45, text: '★★★★★★★★', color: 'white', size: 6},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Ecuador',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 30, fill: true, color: '#FCDD09'},
                    {type: 'rect', x: 10, y: 50, w: 80, h: 15, fill: true, color: '#003893'},
                    {type: 'rect', x: 10, y: 65, w: 80, h: 15, fill: true, color: '#CE1126'},
                    {type: 'text', x: 50, y: 55, text: '🦅', color: '#FCDD09', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Uruguay',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 6, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 26, w: 80, h: 6, fill: true, color: '#0038A8'},
                    {type: 'rect', x: 10, y: 32, w: 80, h: 6, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 38, w: 80, h: 6, fill: true, color: '#0038A8'},
                    {type: 'rect', x: 10, y: 44, w: 80, h: 6, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 20, w: 32, h: 30, fill: true, color: 'white'},
                    {type: 'text', x: 26, y: 40, text: '☀', color: '#FCDD09', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Paraguay',
                continent: 'americas',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#D52B1E'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#0038A8'},
                    {type: 'text', x: 50, y: 55, text: '★', color: '#FCDD09', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            
            // AFRICA
            {
                name: 'Nigeria',
                continent: 'africa',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 27, h: 60, fill: true, color: '#008751'},
                    {type: 'rect', x: 37, y: 20, w: 26, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 63, y: 20, w: 27, h: 60, fill: true, color: '#008751'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'South Africa',
                continent: 'africa',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 12, fill: true, color: '#E03C31'},
                    {type: 'rect', x: 10, y: 68, w: 80, h: 12, fill: true, color: '#001489'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Egypt',
                continent: 'africa',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#CE1126'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#000000'},
                    {type: 'text', x: 50, y: 55, text: '🦅', color: '#FFD700', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Kenya',
                continent: 'africa',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 15, fill: true, color: '#000000'},
                    {type: 'rect', x: 10, y: 35, w: 80, h: 15, fill: true, color: '#CE1126'},
                    {type: 'rect', x: 10, y: 50, w: 80, h: 15, fill: true, color: 'white'},
                    {type: 'rect', x: 10, y: 65, w: 80, h: 15, fill: true, color: '#007A3D'},
                    {type: 'text', x: 50, y: 55, text: '🛡', color: '#000000', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Morocco',
                continent: 'africa',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#C1272D'},
                    {type: 'text', x: 50, y: 55, text: '★', color: '#006233', size: 24},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Algeria',
                continent: 'africa',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 40, h: 60, fill: true, color: '#006233'},
                    {type: 'rect', x: 50, y: 20, w: 40, h: 60, fill: true, color: 'white'},
                    {type: 'text', x: 50, y: 55, text: '☾★', color: '#D21034', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Tunisia',
                continent: 'africa',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#E70013'},
                    {type: 'circle', x: 50, y: 50, radius: 18, fill: true, color: 'white'},
                    {type: 'text', x: 50, y: 55, text: '☾★', color: '#E70013', size: 14},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Ghana',
                continent: 'africa',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#CE1126'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: '#FCD116'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#006B3F'},
                    {type: 'text', x: 50, y: 55, text: '★', color: '#000000', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Ethiopia',
                continent: 'africa',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 20, fill: true, color: '#078930'},
                    {type: 'rect', x: 10, y: 40, w: 80, h: 20, fill: true, color: '#FCDD09'},
                    {type: 'rect', x: 10, y: 60, w: 80, h: 20, fill: true, color: '#DA020E'},
                    {type: 'circle', x: 50, y: 50, radius: 12, fill: true, color: '#0F47AF'},
                    {type: 'text', x: 50, y: 55, text: '★', color: '#FCDD09', size: 12},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Senegal',
                continent: 'africa',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 27, h: 60, fill: true, color: '#00853F'},
                    {type: 'rect', x: 37, y: 20, w: 26, h: 60, fill: true, color: '#FDEF42'},
                    {type: 'rect', x: 63, y: 20, w: 27, h: 60, fill: true, color: '#E31B23'},
                    {type: 'text', x: 50, y: 55, text: '★', color: '#00853F', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            
            // OCEANIA
            {
                name: 'Australia',
                continent: 'oceania',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#012169'},
                    {type: 'rect', x: 10, y: 20, w: 40, h: 30, fill: true, color: '#012169'},
                    {type: 'text', x: 30, y: 35, text: '🇬🇧', color: 'white', size: 12},
                    {type: 'text', x: 65, y: 45, text: '★', color: 'white', size: 12},
                    {type: 'text', x: 75, y: 40, text: '★', color: 'white', size: 8},
                    {type: 'text', x: 80, y: 55, text: '★', color: 'white', size: 8},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'New Zealand',
                continent: 'oceania',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#012169'},
                    {type: 'rect', x: 10, y: 20, w: 40, h: 30, fill: true, color: '#012169'},
                    {type: 'text', x: 30, y: 35, text: '🇬🇧', color: 'white', size: 12},
                    {type: 'text', x: 75, y: 45, text: '★★', color: 'white', size: 10},
                    {type: 'text', x: 80, y: 60, text: '★★', color: 'white', size: 8},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Fiji',
                continent: 'oceania',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#68BFE5'},
                    {type: 'rect', x: 10, y: 20, w: 40, h: 30, fill: true, color: '#012169'},
                    {type: 'text', x: 30, y: 35, text: '🇬🇧', color: 'white', size: 12},
                    {type: 'text', x: 70, y: 55, text: '🛡', color: 'white', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Papua New Guinea',
                continent: 'oceania',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 30, fill: true, color: '#CE1126'},
                    {type: 'rect', x: 10, y: 50, w: 80, h: 30, fill: true, color: '#000000'},
                    {type: 'text', x: 20, y: 35, text: '★★★★★', color: 'white', size: 8},
                    {type: 'text', x: 70, y: 65, text: '🐦', color: '#FCDD09', size: 16},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Samoa',
                continent: 'oceania',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#CE1126'},
                    {type: 'rect', x: 10, y: 20, w: 40, h: 30, fill: true, color: '#002868'},
                    {type: 'text', x: 30, y: 35, text: '★★★★★', color: 'white', size: 8},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            },
            {
                name: 'Tonga',
                continent: 'oceania',
                steps: [
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, fill: true, color: '#C8102E'},
                    {type: 'rect', x: 10, y: 20, w: 32, h: 30, fill: true, color: 'white'},
                    {type: 'rect', x: 24, y: 20, w: 4, h: 30, fill: true, color: '#C8102E'},
                    {type: 'rect', x: 10, y: 32, w: 32, h: 4, fill: true, color: '#C8102E'},
                    {type: 'rect', x: 10, y: 20, w: 80, h: 60, stroke: true}
                ]
            }
        ];
        
        return flagTemplates.filter(flag => flag.continent === continent);
    }
    
    drawTemplate(ctx, steps, width, height) {
        ctx.clearRect(0, 0, width, height);
        ctx.strokeStyle = '#000';
        ctx.fillStyle = '#000';
        ctx.lineWidth = 2;
        
        steps.forEach(step => {
            ctx.beginPath();
            
            // Set colors if specified
            if (step.color) {
                ctx.fillStyle = step.color;
                ctx.strokeStyle = step.color;
            }
            
            switch(step.type) {
                case 'circle':
                    ctx.arc(step.x, step.y, step.radius, 0, 2 * Math.PI);
                    if (step.fill) ctx.fill();
                    if (step.stroke !== false) ctx.stroke();
                    break;
                    
                case 'rect':
                    ctx.rect(step.x, step.y, step.w, step.h);
                    if (step.fill) ctx.fill();
                    if (step.stroke !== false) ctx.stroke();
                    break;
                    
                case 'triangle':
                    ctx.moveTo(step.x1, step.y1);
                    ctx.lineTo(step.x2, step.y2);
                    ctx.lineTo(step.x3, step.y3);
                    ctx.closePath();
                    if (step.fill) ctx.fill();
                    if (step.stroke !== false) ctx.stroke();
                    break;
                    
                case 'diamond':
                    const halfW = step.w / 2;
                    const halfH = step.h / 2;
                    ctx.moveTo(step.x, step.y - halfH);
                    ctx.lineTo(step.x + halfW, step.y);
                    ctx.lineTo(step.x, step.y + halfH);
                    ctx.lineTo(step.x - halfW, step.y);
                    ctx.closePath();
                    if (step.fill) ctx.fill();
                    if (step.stroke !== false) ctx.stroke();
                    break;
                    
                case 'text':
                    ctx.font = `${step.size || 16}px Arial`;
                    if (step.color) ctx.fillStyle = step.color;
                    ctx.fillText(step.text, step.x, step.y);
                    break;
                    
                case 'arc':
                    if (step.lineWidth) ctx.lineWidth = step.lineWidth;
                    ctx.arc(step.x, step.y, step.radius, step.startAngle || 0, step.endAngle || 2 * Math.PI);
                    if (step.fill) ctx.fill();
                    if (step.stroke !== false) ctx.stroke();
                    break;
                    
                case 'line':
                    if (step.lineWidth) ctx.lineWidth = step.lineWidth;
                    ctx.moveTo(step.x1, step.y1);
                    ctx.lineTo(step.x2, step.y2);
                    ctx.stroke();
                    break;
            }
        });
    }
    
    setTemplateAsReference(template, dataURL) {
        const refDiv = document.getElementById('referenceContainer');
        refDiv.innerHTML = `
            <div>
                <h4>${template.name}</h4>
                <img src="${dataURL}" alt="${template.name}" style="max-width: 100%; height: auto;">
                <p>Draw this ${template.name} on your canvas!</p>
            </div>
        `;
    }
    
    saveDrawing() {
        const dataURL = this.canvas.toDataURL();
        const timestamp = new Date().toISOString();
        const id = 'drawing_' + Date.now();
        
        const savedDrawings = JSON.parse(localStorage.getItem('artStudioDrawings') || '[]');
        savedDrawings.push({
            id: id,
            dataURL: dataURL,
            timestamp: timestamp
        });
        
        localStorage.setItem('artStudioDrawings', JSON.stringify(savedDrawings));
        this.loadGallery();
        
        // Show success message
        const message = document.createElement('div');
        message.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #4CAF50; color: white; padding: 10px; border-radius: 5px; z-index: 1000;';
        message.textContent = 'Drawing saved! ✅';
        document.body.appendChild(message);
        setTimeout(() => message.remove(), 3000);
    }
    
    loadGallery() {
        const gallery = document.getElementById('gallery');
        const savedDrawings = JSON.parse(localStorage.getItem('artStudioDrawings') || '[]');
        
        gallery.innerHTML = '';
        
        if (savedDrawings.length === 0) {
            gallery.innerHTML = '<p>No saved drawings yet. Create and save your first masterpiece!</p>';
            return;
        }
        
        savedDrawings.reverse().forEach(drawing => {
            const item = document.createElement('div');
            item.className = 'gallery-item';
            item.innerHTML = `
                <img src="${drawing.dataURL}" alt="Saved drawing">
                <div class="gallery-actions">
                    <button onclick="artStudio.downloadDrawing('${drawing.dataURL}', '${drawing.id}')">Download</button>
                    <button onclick="artStudio.deleteDrawing('${drawing.id}')">Delete</button>
                </div>
            `;
            gallery.appendChild(item);
        });
    }
    
    downloadDrawing(dataURL, id) {
        const link = document.createElement('a');
        link.download = `artwork_${id}.png`;
        link.href = dataURL;
        link.click();
    }
    
    deleteDrawing(id) {
        const savedDrawings = JSON.parse(localStorage.getItem('artStudioDrawings') || '[]');
        const filteredDrawings = savedDrawings.filter(drawing => drawing.id !== id);
        localStorage.setItem('artStudioDrawings', JSON.stringify(filteredDrawings));
        this.loadGallery();
    }
    
    placeStamp(x, y) {
        this.ctx.font = `${this.currentSize * 2}px Arial`;
        this.ctx.fillStyle = this.currentColor;
        this.ctx.fillText(this.selectedStamp, x, y);
    }
}

// Initialize when page loads
let artStudio;
document.addEventListener('DOMContentLoaded', () => {
    artStudio = new ArtStudio();
    window.artStudio = artStudio;
});