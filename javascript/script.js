/*
  ============================================================================
  PROPRIETÁRIO: Mauricio Spark
  MARCA:        Spark Mauricio
  PROJETO:      ForestFlow
  VERSÃO:       v1.0.0
  LINHAGEM:     SPARK
  ============================================================================
  Documento de Planejamento de Escopo
  COPYRIGHT: © 2026 / Mauricio Spark. Todos os direitos reservados.
  ============================================================================
*/

// Load data from JSON file
let familyData = {};
let selectedSurname = null;

// Zoom and pan state
let scale = 1;
let translateX = 0;
let translateY = 0;
let isDragging = false;
let startX, startY;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadFamilyData();
    setupEventListeners();
    setupZoomAndPan();
});

// Load family data from JSON file
async function loadFamilyData() {
    try {
        const response = await fetch('json/data.json');
        familyData = await response.json();
        renderFamilyTree();
        populateSurnameFilter();
        populateParentSelects();
    } catch (error) {
        console.error('Error loading family data:', error);
        alert('Erro ao carregar dados da família. Verifique se o arquivo data.json existe.');
    }
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('toggleFormBtn').addEventListener('click', toggleRegistrationForm);
    document.getElementById('closeFormBtn').addEventListener('click', toggleRegistrationForm);
    document.getElementById('closePanelBtn').addEventListener('click', closeDetailsPanel);
    document.getElementById('resetViewBtn').addEventListener('click', resetView);
    document.getElementById('surnameFilter').addEventListener('change', handleSurnameFilter);
    document.getElementById('addMemberForm').addEventListener('submit', handleAddMember);
    
    // Zoom controls
    document.getElementById('zoomInBtn').addEventListener('click', () => zoom(0.1));
    document.getElementById('zoomOutBtn').addEventListener('click', () => zoom(-0.1));
    document.getElementById('zoomResetBtn').addEventListener('click', resetZoom);
}

// Setup zoom and pan functionality
function setupZoomAndPan() {
    const container = document.getElementById('treeContainer');
    
    container.addEventListener('mousedown', (e) => {
        if (e.target.closest('.member-node') || e.target.closest('.details-panel') || e.target.closest('.registration-form')) return;
        isDragging = true;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        container.style.cursor = 'grabbing';
    });
    
    container.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        translateX = e.clientX - startX;
        translateY = e.clientY - startY;
        updateTransform();
    });
    
    container.addEventListener('mouseup', () => {
        isDragging = false;
        container.style.cursor = 'grab';
    });
    
    container.addEventListener('mouseleave', () => {
        isDragging = false;
        container.style.cursor = 'grab';
    });
    
    container.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        zoom(delta);
    });
}

function zoom(delta) {
    scale = Math.max(0.5, Math.min(2, scale + delta));
    updateTransform();
}

function resetZoom() {
    scale = 1;
    translateX = 0;
    translateY = 0;
    updateTransform();
}

function updateTransform() {
    const canvas = document.getElementById('treeCanvas');
    canvas.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
}

// Render the family tree
function renderFamilyTree() {
    const treeContainer = document.getElementById('familyTree');
    const svgContainer = document.getElementById('svgConnections');
    treeContainer.innerHTML = '';
    svgContainer.innerHTML = '';

    if (!familyData.familyMembers || familyData.familyMembers.length === 0) {
        treeContainer.innerHTML = '<p>Nenhum membro da família cadastrado.</p>';
        return;
    }

    // Organize members by generation
    const generations = organizeByGeneration();
    
    // Store node positions for SVG connections
    const nodePositions = new Map();
    
    // Render each generation
    generations.forEach((generation, index) => {
        const generationDiv = document.createElement('div');
        generationDiv.className = 'generation';

        generation.forEach(member => {
            const memberNode = createMemberNode(member);
            generationDiv.appendChild(memberNode);
            
            // Store position for SVG connections
            nodePositions.set(member.id, {
                element: memberNode,
                generation: index
            });
        });

        treeContainer.appendChild(generationDiv);
    });
    
    // Draw SVG connections after nodes are rendered
    setTimeout(() => {
        drawConnections(nodePositions, generations);
    }, 100);
}

// Draw SVG connections between family members
function drawConnections(nodePositions, generations) {
    const svgContainer = document.getElementById('svgConnections');
    const treeContainer = document.getElementById('familyTree');
    
    // Set SVG size to match tree container
    const treeRect = treeContainer.getBoundingClientRect();
    svgContainer.setAttribute('width', treeRect.width);
    svgContainer.setAttribute('height', treeRect.height);
    
    // Clear existing connections
    svgContainer.innerHTML = '';
    
    // Draw connections from parents to children
    generations.forEach((generation, genIndex) => {
        if (genIndex === generations.length - 1) return; // Skip last generation
        
        generation.forEach(parent => {
            if (parent.childrenIds.length === 0) return;
            
            const parentPos = getNodePosition(parent.id, nodePositions);
            if (!parentPos) return;
            
            parent.childrenIds.forEach(childId => {
                const childPos = getNodePosition(childId, nodePositions);
                if (!childPos) return;
                
                // Create SVG path for connection
                const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                const d = createConnectionPath(parentPos, childPos);
                path.setAttribute('d', d);
                path.setAttribute('class', 'connection-line');
                path.setAttribute('data-parent-id', parent.id);
                path.setAttribute('data-child-id', childId);
                
                // Store surnames for filtering
                const surnames = parent.passedSurnames.join(',');
                path.setAttribute('data-surnames', surnames);
                
                svgContainer.appendChild(path);
            });
        });
    });
}

// Get node position relative to tree container
function getNodePosition(memberId, nodePositions) {
    const nodeData = nodePositions.get(memberId);
    if (!nodeData) return null;
    
    const element = nodeData.element;
    const treeContainer = document.getElementById('familyTree');
    const treeRect = treeContainer.getBoundingClientRect();
    const nodeRect = element.getBoundingClientRect();
    
    return {
        x: nodeRect.left - treeRect.left + nodeRect.width / 2,
        y: nodeRect.top - treeRect.top + nodeRect.height / 2,
        width: nodeRect.width,
        height: nodeRect.height
    };
}

// Create SVG path for connection
function createConnectionPath(parentPos, childPos) {
    const parentBottom = parentPos.y + parentPos.height / 2;
    const childTop = childPos.y - childPos.height / 2;
    const midY = (parentBottom + childTop) / 2;
    
    return `M ${parentPos.x} ${parentBottom} L ${parentPos.x} ${midY} L ${childPos.x} ${midY} L ${childPos.x} ${childTop}`;
}

// Organize members by generation
function organizeByGeneration() {
    const generations = [];
    const processed = new Set();
    const members = familyData.familyMembers;

    // Find root members (those without parents in the dataset)
    const rootMembers = members.filter(m => !m.fatherId && !m.motherId);
    
    // Process each root member and their descendants
    rootMembers.forEach(root => {
        const queue = [{ member: root, generation: 0 }];
        
        while (queue.length > 0) {
            const { member, generation } = queue.shift();
            
            if (processed.has(member.id)) continue;
            processed.add(member.id);

            if (!generations[generation]) {
                generations[generation] = [];
            }
            generations[generation].push(member);

            // Add children to queue
            const children = members.filter(m => m.fatherId === member.id || m.motherId === member.id);
            children.forEach(child => {
                queue.push({ member: child, generation: generation + 1 });
            });
        }
    });

    // Add any remaining members not connected to roots
    members.forEach(member => {
        if (!processed.has(member.id)) {
            if (!generations[0]) generations[0] = [];
            generations[0].push(member);
        }
    });

    return generations;
}

// Create a member node element
function createMemberNode(member) {
    const node = document.createElement('div');
    node.className = `member-node ${member.gender}`;
    node.dataset.id = member.id;

    // Check for lineage interruption
    const lineageInterrupted = checkLineageInterruption(member);
    if (lineageInterrupted) {
        node.classList.add('lineage-interrupted');
        
        // Add warning icon
        const warningIcon = document.createElement('div');
        warningIcon.className = 'lineage-warning';
        warningIcon.textContent = '⚠️';
        node.appendChild(warningIcon);
    }

    const name = document.createElement('div');
    name.className = 'member-name';
    name.textContent = member.name;
    node.appendChild(name);

    const years = document.createElement('div');
    years.className = 'member-years';
    const deathYear = member.deathYear ? member.deathYear : 'presente';
    years.textContent = `${member.birthYear} - ${deathYear}`;
    node.appendChild(years);

    const surnamesDiv = document.createElement('div');
    surnamesDiv.className = 'member-surnames';

    member.currentSurnames.forEach(surname => {
        const surnameTag = document.createElement('span');
        surnameTag.className = 'surname-tag';
        surnameTag.textContent = surname;
        
        // Check if surname is lost (not passed to children)
        if (member.childrenIds.length > 0 && !member.passedSurnames.includes(surname)) {
            surnameTag.classList.add('lost');
        } else if (member.passedSurnames.includes(surname)) {
            surnameTag.classList.add('transmitted');
        }
        
        surnameTag.addEventListener('click', (e) => {
            e.stopPropagation();
            highlightSurnamePath(surname);
        });
        
        surnamesDiv.appendChild(surnameTag);
    });

    node.appendChild(surnamesDiv);

    // Click event to show details
    node.addEventListener('click', () => showMemberDetails(member));

    return node;
}

// Check if a member's lineage is interrupted
function checkLineageInterruption(member) {
    // A lineage is interrupted if:
    // 1. The member has inherited surnames
    // 2. The member has children
    // 3. None of the inherited surnames were passed to children
    if (member.childrenIds.length === 0) return false;
    if (member.inheritedSurnames.length === 0) return false;
    
    const passedAny = member.inheritedSurnames.some(surname => 
        member.passedSurnames.includes(surname)
    );
    
    return !passedAny;
}

// Highlight the path of a specific surname
function highlightSurnamePath(surname) {
    selectedSurname = surname;
    
    // Remove previous highlights
    document.querySelectorAll('.member-node').forEach(node => {
        node.classList.remove('highlighted');
    });
    
    document.querySelectorAll('.surname-tag').forEach(tag => {
        tag.classList.remove('highlighted');
    });
    
    document.querySelectorAll('.connection-line').forEach(line => {
        line.classList.remove('highlighted', 'dimmed');
    });

    // Find all members who have or had this surname
    const membersWithSurname = familyData.familyMembers.filter(member => 
        member.inheritedSurnames.includes(surname) || 
        member.currentSurnames.includes(surname) ||
        member.passedSurnames.includes(surname)
    );

    // Highlight these members
    membersWithSurname.forEach(member => {
        const node = document.querySelector(`.member-node[data-id="${member.id}"]`);
        if (node) {
            node.classList.add('highlighted');
        }
        
        // Highlight surname tags
        const surnameTags = node.querySelectorAll('.surname-tag');
        surnameTags.forEach(tag => {
            if (tag.textContent === surname) {
                tag.classList.add('highlighted');
            }
        });
    });
    
    // Highlight connection lines that transmit this surname
    document.querySelectorAll('.connection-line').forEach(line => {
        const lineSurnames = line.getAttribute('data-surnames');
        if (lineSurnames && lineSurnames.includes(surname)) {
            line.classList.add('highlighted');
        } else {
            line.classList.add('dimmed');
        }
    });
}

// Show member details in the side panel
function showMemberDetails(member) {
    const panel = document.getElementById('detailsPanel');
    panel.classList.remove('hidden');
    panel.classList.add('visible');

    document.getElementById('panelName').textContent = member.name;
    document.getElementById('panelBirthYear').textContent = member.birthYear;
    document.getElementById('panelDeathYear').textContent = member.deathYear || 'presente';
    document.getElementById('panelGender').textContent = member.gender === 'male' ? 'Masculino' : 'Feminino';

    // Inherited surnames
    const inheritedDiv = document.getElementById('panelInheritedSurnames');
    inheritedDiv.innerHTML = '';
    member.inheritedSurnames.forEach(surname => {
        const tag = createSurnameTag(surname, 'inherited');
        inheritedDiv.appendChild(tag);
    });

    // Current surnames
    const currentDiv = document.getElementById('panelCurrentSurnames');
    currentDiv.innerHTML = '';
    member.currentSurnames.forEach(surname => {
        const tag = createSurnameTag(surname, 'current');
        currentDiv.appendChild(tag);
    });

    // Passed surnames
    const passedDiv = document.getElementById('panelPassedSurnames');
    passedDiv.innerHTML = '';
    member.passedSurnames.forEach(surname => {
        const tag = createSurnameTag(surname, 'passed');
        passedDiv.appendChild(tag);
    });

    // Lineage status
    const statusDiv = document.getElementById('panelLineageStatus');
    const lineageInterrupted = checkLineageInterruption(member);
    
    if (lineageInterrupted) {
        statusDiv.innerHTML = '<div class="lineage-status-alert interrupted">⚠️ Linhagem Interrompida: Este membro foi o último a carregar certos sobrenomes e não os transmitiu aos filhos.</div>';
    } else if (member.childrenIds.length === 0) {
        statusDiv.innerHTML = '<div class="lineage-status-alert unknown">ℹ️ Sem filhos: Não é possível determinar se a linhagem continuará.</div>';
    } else {
        statusDiv.innerHTML = '<div class="lineage-status-alert continued">✅ Linhagem Continuada: Os sobrenomes foram transmitidos para a próxima geração.</div>';
    }
}

// Create a surname tag element
function createSurnameTag(surname, type) {
    const tag = document.createElement('span');
    tag.className = 'surname-tag';
    tag.textContent = surname;
    
    if (type === 'inherited') {
        tag.style.background = '#4a90d9';
    } else if (type === 'passed') {
        tag.style.background = '#4caf50';
    }
    
    tag.addEventListener('click', () => highlightSurnamePath(surname));
    
    return tag;
}

// Close the details panel
function closeDetailsPanel() {
    const panel = document.getElementById('detailsPanel');
    panel.classList.remove('visible');
    panel.classList.add('hidden');
}

// Reset the view
function resetView() {
    selectedSurname = null;
    document.querySelectorAll('.member-node').forEach(node => {
        node.classList.remove('highlighted');
    });
    
    document.querySelectorAll('.surname-tag').forEach(tag => {
        tag.classList.remove('highlighted');
    });
    
    document.querySelectorAll('.connection-line').forEach(line => {
        line.classList.remove('highlighted', 'dimmed');
    });
    
    document.getElementById('surnameFilter').value = '';
    closeDetailsPanel();
    resetZoom();
}

// Populate the surname filter dropdown
function populateSurnameFilter() {
    const select = document.getElementById('surnameFilter');
    select.innerHTML = '<option value="">Todos os Sobrenomes</option>';
    
    const allSurnames = new Set();
    familyData.familyMembers.forEach(member => {
        member.currentSurnames.forEach(surname => {
            allSurnames.add(surname);
        });
    });

    Array.from(allSurnames).sort().forEach(surname => {
        const option = document.createElement('option');
        option.value = surname;
        option.textContent = surname;
        select.appendChild(option);
    });
}

// Handle surname filter change
function handleSurnameFilter(e) {
    const surname = e.target.value;
    if (surname) {
        highlightSurnamePath(surname);
    } else {
        resetView();
    }
}

// Toggle registration form visibility
function toggleRegistrationForm() {
    const form = document.getElementById('registrationForm');
    form.classList.toggle('hidden');
    form.classList.toggle('visible');
}

// Populate parent selects in registration form
function populateParentSelects() {
    const fatherSelect = document.getElementById('memberFather');
    const motherSelect = document.getElementById('memberMother');
    const spouseSelect = document.getElementById('memberSpouse');

    // Clear existing options (keep the first one)
    [fatherSelect, motherSelect, spouseSelect].forEach(select => {
        while (select.options.length > 1) {
            select.remove(1);
        }
    });

    familyData.familyMembers.forEach(member => {
        const option = document.createElement('option');
        option.value = member.id;
        option.textContent = member.name;

        // Add to appropriate select based on gender
        if (member.gender === 'male') {
            fatherSelect.appendChild(option.cloneNode(true));
            spouseSelect.appendChild(option.cloneNode(true));
        } else {
            motherSelect.appendChild(option.cloneNode(true));
            spouseSelect.appendChild(option.cloneNode(true));
        }
    });
}

// Handle adding a new member
function handleAddMember(e) {
    e.preventDefault();

    const newMember = {
        id: Date.now(), // Simple ID generation
        name: document.getElementById('memberName').value,
        birthYear: parseInt(document.getElementById('memberBirthYear').value),
        deathYear: null,
        gender: document.getElementById('memberGender').value,
        fatherId: document.getElementById('memberFather').value ? parseInt(document.getElementById('memberFather').value) : null,
        motherId: document.getElementById('memberMother').value ? parseInt(document.getElementById('memberMother').value) : null,
        spouseId: document.getElementById('memberSpouse').value ? parseInt(document.getElementById('memberSpouse').value) : null,
        inheritedSurnames: parseSurnames(document.getElementById('inheritedSurnames').value),
        currentSurnames: parseSurnames(document.getElementById('currentSurnames').value),
        passedSurnames: parseSurnames(document.getElementById('passedSurnames').value),
        childrenIds: []
    };

    // Add spouse reference if applicable
    if (newMember.spouseId) {
        const spouse = familyData.familyMembers.find(m => m.id === newMember.spouseId);
        if (spouse) {
            spouse.spouseId = newMember.id;
        }
    }

    // Add to parents' children lists
    if (newMember.fatherId) {
        const father = familyData.familyMembers.find(m => m.id === newMember.fatherId);
        if (father && !father.childrenIds.includes(newMember.id)) {
            father.childrenIds.push(newMember.id);
        }
    }

    if (newMember.motherId) {
        const mother = familyData.familyMembers.find(m => m.id === newMember.motherId);
        if (mother && !mother.childrenIds.includes(newMember.id)) {
            mother.childrenIds.push(newMember.id);
        }
    }

    familyData.familyMembers.push(newMember);
    
    // Save to JSON file (this would require a backend in production)
    saveDataToFile();
    
    // Re-render the tree
    renderFamilyTree();
    populateSurnameFilter();
    populateParentSelects();

    // Reset and close form
    document.getElementById('addMemberForm').reset();
    toggleRegistrationForm();

    alert('Membro adicionado com sucesso!');
}

// Parse comma-separated surnames
function parseSurnames(surnameString) {
    if (!surnameString.trim()) return [];
    return surnameString.split(',').map(s => s.trim()).filter(s => s.length > 0);
}

// Save data to JSON file (client-side download)
function saveDataToFile() {
    const dataStr = JSON.stringify(familyData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'data.json';
    link.click();
    
    URL.revokeObjectURL(url);
}
