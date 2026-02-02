import { PaintProduct } from '../types';

export const API_BASE_URL = 'https://api.plascon.com';

export const TRENDY_COLORS = [
    { hex: '#F78E69', name: 'Peach Fuzz', rgb: '247, 142, 105' },
    { hex: '#5B7A8C', name: 'Blue Nova', rgb: '91, 122, 140' },
    { hex: '#D4D8D1', name: 'Airy Blue', rgb: '212, 216, 209' },
    { hex: '#4A5335', name: 'Deep Forest', rgb: '74, 83, 53' },
    { hex: '#E2C391', name: 'Amber Glow', rgb: '226, 195, 145' },
    { hex: '#8E7662', name: 'Toasted Almond', rgb: '142, 118, 98' },
    { hex: '#7C7161', name: 'Natural Clay', rgb: '124, 113, 97' },
];

export const PAINT_PRODUCTS: Record<string, PaintProduct[]> = {
    "Interior": [
        { "name": "Vinyl Silk", "coverage": 11 },
        { "name": "Vinyl Matt", "coverage": 11 },
        { "name": "Anti Mosquito Paint", "coverage": 9 },
        { "name": "Budget Emulsion", "coverage": 9 },
        { "name": "Budget Gloss", "coverage": 11 },
        { "name": "Budget Undercoat", "coverage": 9 },
        { "name": "Dampseal", "coverage": 5 },
        { "name": "Eggshell Enamel", "coverage": 11 },
        { "name": "Floor Paint", "coverage": 9 },
        { "name": "Super Gloss", "coverage": 11 },
        { "name": "Woodcare Interior", "coverage": 13 },
        { "name": "Archi-texture Abetone", "coverage": 2.5 },
        { "name": "Archi-texture Graffiante", "coverage": 2 },
        { "name": "Archi-texture Marble-tex", "coverage": 2.5 },
        { "name": "Plascon Brickseal", "coverage": 7 }
    ],
    "Exterior": [
        { "name": "Budget Undercoat", "coverage": 9 },
        { "name": "Dampseal", "coverage": 5 },
        { "name": "Eggshell Enamel", "coverage": 11 },
        { "name": "Super Gloss", "coverage": 11 },
        { "name": "Woodcare Exterior", "coverage": 11 },
        { "name": "Archi-texture Abetone", "coverage": 2.5 },
        { "name": "Archi-texture Graffiante", "coverage": 2 },
        { "name": "Plascon Brickseal", "coverage": 7 },
        { "name": "Roof Paint", "coverage": 7 }
    ],
    "Roof": [
        { "name": "Roof Paint", "coverage": 7 }
    ],
    "Trims & Gutters": [
        { "name": "Budget Gloss", "coverage": 11 },
        { "name": "Eggshell Enamel", "coverage": 11 },
        { "name": "Super Gloss", "coverage": 11 },
        { "name": "Plascon Brickseal", "coverage": 7 }
    ],
    "Automotive": [
        { "name": "Fast Dry", "coverage": 11 },
        { "name": "Nitrocelluose (NC)", "coverage": 9 },
        { "name": "Plascryl Thinner", "coverage": null },
        { "name": "Plascryl 2K Acrylic Refinish", "coverage": 8 }
    ]
};

export const ROOM_CONTEXTS = [
    { id: 'living-room', name: 'Living Room', icon: 'chair' },
    { id: 'bedroom', name: 'Bedroom', icon: 'bed' },
    { id: 'kitchen', name: 'Kitchen', icon: 'countertops' },
    { id: 'office', name: 'Home Office', icon: 'laptop_mac' },
    { id: 'exterior', name: 'House Exterior', icon: 'home' },
];

