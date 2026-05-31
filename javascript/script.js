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
let isUserTree = false; // Flag to track if user has started their own tree
const LOCAL_STORAGE_KEY = 'forestflow_familyData';
const MOCK_DATA_LOADED_KEY = 'forestflow_mockLoaded';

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
    // Check if user has their own tree in localStorage
    const storedData = localStorage.getItem(LOCAL_STORAGE_KEY);
    const userTreeFlag = localStorage.getItem('forestflow_userTree');
    
    if (storedData && userTreeFlag === 'true') {
        // Load user's tree from localStorage
        try {
            familyData = JSON.parse(storedData);
            isUserTree = true;
            renderFamilyTree();
            populateSurnameFilter();
            populateParentSelects();
            console.log('Loaded user tree from localStorage');
            return;
        } catch (error) {
            console.error('Error parsing localStorage data:', error);
            localStorage.removeItem(LOCAL_STORAGE_KEY);
            localStorage.removeItem('forestflow_userTree');
        }
    }
    
    // Start with empty state
    familyData = {
        familyMembers: []
    };
    isUserTree = false;
    renderFamilyTree();
    populateSurnameFilter();
    populateParentSelects();
    console.log('Started with empty state');
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('toggleFormBtn').addEventListener('click', toggleRegistrationForm);
    document.getElementById('closeFormBtn').addEventListener('click', toggleRegistrationForm);
    document.getElementById('closePanelBtn').addEventListener('click', closeDetailsPanel);
    document.getElementById('resetViewBtn').addEventListener('click', resetView);
    document.getElementById('surnameFilter').addEventListener('change', handleSurnameFilter);
    document.getElementById('addMemberForm').addEventListener('submit', handleAddMember);
    
    // Persistence buttons
    document.getElementById('exportTreeBtn').addEventListener('click', exportTree);
    document.getElementById('importTreeBtn').addEventListener('click', () => document.getElementById('importFileInput').click());
    document.getElementById('importFileInput').addEventListener('change', importTree);
    document.getElementById('saveTreeBtn').addEventListener('click', () => {
        saveToLocalStorage();
        alert('Dados salvos com sucesso!');
    });
    
    // Marriage and divorce buttons
    document.getElementById('registerMarriageBtn').addEventListener('click', toggleMarriageForm);
    document.getElementById('closeMarriageFormBtn').addEventListener('click', toggleMarriageForm);
    document.getElementById('registerDivorceBtn').addEventListener('click', toggleDivorceForm);
    document.getElementById('closeDivorceFormBtn').addEventListener('click', toggleDivorceForm);
    document.getElementById('addMarriageForm').addEventListener('submit', handleMarriage);
    document.getElementById('addDivorceForm').addEventListener('submit', handleDivorce);
    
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
        treeContainer.innerHTML = '<div class="empty-state"><p>Nenhum membro cadastrado. Clique em "Adicionar Membro" para iniciar sua árvore.</p></div>';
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
    
    // Draw marriage lines between spouses
    familyData.familyMembers.forEach(member => {
        if (!member.relationships) return;
        
        member.relationships.forEach(rel => {
            if (rel.type === 'marriage') {
                const spousePos = getNodePosition(rel.partnerId, nodePositions);
                const memberPos = getNodePosition(member.id, nodePositions);
                
                if (spousePos && memberPos) {
                    // Only draw once (avoid duplicate lines)
                    if (member.id < rel.partnerId) {
                        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                        const d = createMarriagePath(memberPos, spousePos);
                        path.setAttribute('d', d);
                        
                        // Set class based on divorce status
                        if (rel.divorceDate) {
                            path.setAttribute('class', 'marriage-line divorced');
                        } else {
                            path.setAttribute('class', 'marriage-line');
                        }
                        
                        svgContainer.appendChild(path);
                    }
                }
            }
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

// Create SVG path for marriage line (horizontal connection)
function createMarriagePath(memberPos, spousePos) {
    const memberRight = memberPos.x + memberPos.width / 2;
    const spouseLeft = spousePos.x - spousePos.width / 2;
    const midX = (memberRight + spouseLeft) / 2;
    const y = memberPos.y;
    
    return `M ${memberRight} ${y} L ${midX} ${y} L ${spouseLeft} ${y}`;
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
    const deathDate = member.deathDate ? member.deathDate : 'presente';
    years.textContent = `${member.birthDate} - ${deathDate}`;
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
    document.getElementById('panelBirthYear').textContent = member.birthDate;
    document.getElementById('panelDeathYear').textContent = member.deathDate || 'presente';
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

    // Relationships
    const relationshipsDiv = document.getElementById('panelRelationships');
    relationshipsDiv.innerHTML = '';
    
    if (member.relationships && member.relationships.length > 0) {
        member.relationships.forEach(rel => {
            const partner = familyData.familyMembers.find(m => m.id === rel.partnerId);
            if (partner) {
                const relDiv = document.createElement('div');
                relDiv.className = 'relationship-item';
                
                const status = rel.divorceDate ? '💔 Divorciado' : '💑 Casado';
                const date = rel.divorceDate ? `Divórcio: ${rel.divorceDate}` : `Casamento: ${rel.marriageDate}`;
                
                relDiv.innerHTML = `
                    <p><strong>${partner.name}</strong></p>
                    <p class="relationship-date">${date}</p>
                    <p class="relationship-status">${status}</p>
                    ${rel.surnameChange && rel.newSurname ? `<p class="relationship-surname">Sobrenome: ${rel.newSurname}</p>` : ''}
                `;
                
                relationshipsDiv.appendChild(relDiv);
            }
        });
    } else {
        relationshipsDiv.innerHTML = '<p class="no-relationships">Nenhum relacionamento registrado.</p>';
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

// Toggle marriage form visibility
function toggleMarriageForm() {
    const form = document.getElementById('marriageForm');
    form.classList.toggle('hidden');
    form.classList.toggle('visible');
    
    if (!form.classList.contains('hidden')) {
        populateMarriagePartnerSelect();
    }
}

// Toggle divorce form visibility
function toggleDivorceForm() {
    const form = document.getElementById('divorceForm');
    form.classList.toggle('hidden');
    form.classList.toggle('visible');
    
    if (!form.classList.contains('hidden')) {
        populateDivorcePartnerSelect();
    }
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

// Populate marriage partner select
function populateMarriagePartnerSelect() {
    const husbandSelect = document.getElementById('marriageHusband');
    const wifeSelect = document.getElementById('marriageWife');
    
    husbandSelect.innerHTML = '<option value="">Selecione um homem</option>';
    wifeSelect.innerHTML = '<option value="">Selecione uma mulher</option>';
    
    familyData.familyMembers.forEach(member => {
        const option = document.createElement('option');
        option.value = member.id;
        option.textContent = member.name;
        
        if (member.gender === 'male') {
            husbandSelect.appendChild(option.cloneNode(true));
        } else {
            wifeSelect.appendChild(option.cloneNode(true));
        }
    });
}

// Populate divorce partner select
function populateDivorcePartnerSelect() {
    const select = document.getElementById('divorcePartner');
    select.innerHTML = '<option value="">Selecione um membro</option>';
    
    const currentMemberId = getCurrentMemberId();
    const currentMember = familyData.familyMembers.find(m => m.id === currentMemberId);
    
    if (!currentMember || !currentMember.relationships) return;
    
    // Only show partners that have active marriages with current member
    currentMember.relationships.forEach(rel => {
        if (rel.type === 'marriage' && !rel.divorceDate) {
            const partnerId = rel.partnerId;
            const partner = familyData.familyMembers.find(m => m.id === partnerId);
            if (partner) {
                const option = document.createElement('option');
                option.value = partnerId;
                option.textContent = partner.name;
                select.appendChild(option);
            }
        }
    });
}

// Get current member ID from details panel
function getCurrentMemberId() {
    const panelName = document.getElementById('panelName').textContent;
    const member = familyData.familyMembers.find(m => m.name === panelName);
    return member ? member.id : null;
}

// Handle marriage registration
function handleMarriage(e) {
    e.preventDefault();
    
    const husbandId = parseInt(document.getElementById('marriageHusband').value);
    const wifeId = parseInt(document.getElementById('marriageWife').value);
    const marriageDate = document.getElementById('marriageDate').value;
    const wifeSurnameChange = document.getElementById('wifeSurnameChange').value;
    const husbandSurnameChange = document.getElementById('husbandSurnameChange').value;
    
    if (!husbandId || !wifeId) {
        alert('Selecione tanto o marido quanto a mulher.');
        return;
    }
    
    if (husbandId === wifeId) {
        alert('O marido e a mulher devem ser pessoas diferentes.');
        return;
    }
    
    const husband = familyData.familyMembers.find(m => m.id === husbandId);
    const wife = familyData.familyMembers.find(m => m.id === wifeId);
    
    if (!husband || !wife) {
        alert('Erro ao encontrar membros.');
        return;
    }
    
    // Create marriage relationship for husband
    const husbandMarriage = {
        type: 'marriage',
        partnerId: wifeId,
        marriageDate: marriageDate,
        surnameChange: !!wifeSurnameChange,
        newSurname: wifeSurnameChange || null,
        divorceDate: null
    };
    
    if (!husband.relationships) {
        husband.relationships = [];
    }
    husband.relationships.push(husbandMarriage);
    
    // Create marriage relationship for wife
    const wifeMarriage = {
        type: 'marriage',
        partnerId: husbandId,
        marriageDate: marriageDate,
        surnameChange: !!husbandSurnameChange,
        newSurname: husbandSurnameChange || null,
        divorceDate: null
    };
    
    if (!wife.relationships) {
        wife.relationships = [];
    }
    wife.relationships.push(wifeMarriage);
    
    // Update spouseId for backward compatibility
    husband.spouseId = wifeId;
    wife.spouseId = husbandId;
    
    // Update surnames if changed
    if (wifeSurnameChange) {
        wife.currentSurnames = [wifeSurnameChange];
    }
    if (husbandSurnameChange) {
        husband.currentSurnames = [husbandSurnameChange];
    }
    
    // Save and re-render
    saveToLocalStorage();
    renderFamilyTree();
    
    // Reset and close form
    document.getElementById('addMarriageForm').reset();
    toggleMarriageForm();
    
    alert('Casamento registrado com sucesso!');
}

// Handle divorce registration
function handleDivorce(e) {
    e.preventDefault();
    
    const currentMemberId = getCurrentMemberId();
    const partnerId = parseInt(document.getElementById('divorcePartner').value);
    const divorceDate = document.getElementById('divorceDate').value;
    const returnMaidenName = document.getElementById('returnMaidenName').value;
    
    if (!currentMemberId || !partnerId) {
        alert('Selecione um cônjuge válido.');
        return;
    }
    
    const currentMember = familyData.familyMembers.find(m => m.id === currentMemberId);
    const partner = familyData.familyMembers.find(m => m.id === partnerId);
    
    if (!currentMember || !partner) {
        alert('Erro ao encontrar membros.');
        return;
    }
    
    // Find and update marriage relationship for current member
    const marriageRel = currentMember.relationships.find(r => r.type === 'marriage' && r.partnerId === partnerId && !r.divorceDate);
    if (marriageRel) {
        marriageRel.divorceDate = divorceDate;
    }
    
    // Find and update marriage relationship for partner
    const partnerMarriageRel = partner.relationships.find(r => r.type === 'marriage' && r.partnerId === currentMemberId && !r.divorceDate);
    if (partnerMarriageRel) {
        partnerMarriageRel.divorceDate = divorceDate;
    }
    
    // Return to maiden name if requested
    if (returnMaidenName === 'yes') {
        if (currentMember.inheritedSurnames && currentMember.inheritedSurnames.length > 0) {
            currentMember.currentSurnames = [...currentMember.inheritedSurnames];
        }
        if (partner.inheritedSurnames && partner.inheritedSurnames.length > 0) {
            partner.currentSurnames = [...partner.inheritedSurnames];
        }
    }
    
    // Clear spouseId for divorced members
    currentMember.spouseId = null;
    partner.spouseId = null;
    
    // Save and re-render
    saveToLocalStorage();
    renderFamilyTree();
    showMemberDetails(currentMember);
    
    // Reset and close form
    document.getElementById('addDivorceForm').reset();
    toggleDivorceForm();
    
    alert('Divórcio registrado com sucesso!');
}
function handleAddMember(e) {
    e.preventDefault();

    const newMember = {
        id: Date.now(), // Simple ID generation
        name: document.getElementById('memberName').value,
        birthDate: document.getElementById('memberBirthDate').value,
        deathDate: document.getElementById('memberDeathDate').value || null,
        gender: document.getElementById('memberGender').value,
        fatherId: document.getElementById('memberFather').value ? parseInt(document.getElementById('memberFather').value) : null,
        motherId: document.getElementById('memberMother').value ? parseInt(document.getElementById('memberMother').value) : null,
        spouseId: document.getElementById('memberSpouse').value ? parseInt(document.getElementById('memberSpouse').value) : null,
        inheritedSurnames: parseSurnames(document.getElementById('inheritedSurnames').value),
        currentSurnames: parseSurnames(document.getElementById('currentSurnames').value),
        passedSurnames: parseSurnames(document.getElementById('passedSurnames').value),
        childrenIds: [],
        relationships: [] // Array to store marriages and divorces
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
    
    // Mark as user tree and save to localStorage
    isUserTree = true;
    localStorage.setItem('forestflow_userTree', 'true');
    saveToLocalStorage();
    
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

// Save data to localStorage
function saveToLocalStorage() {
    try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(familyData));
        if (isUserTree) {
            localStorage.setItem('forestflow_userTree', 'true');
        }
        console.log('Data saved to localStorage');
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        alert('Erro ao salvar dados localmente. O armazenamento pode estar cheio.');
    }
}

// Export tree to JSON file
function exportTree() {
    const dataStr = JSON.stringify(familyData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    const timestamp = new Date().toISOString().slice(0, 10);
    link.download = `forestflow_arvore_${timestamp}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    console.log('Tree exported successfully');
}

// Import tree from JSON file
function importTree(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            
            // Validate structure
            if (!importedData.familyMembers || !Array.isArray(importedData.familyMembers)) {
                throw new Error('Estrutura de arquivo inválida');
            }
            
            // Validate each member has required fields
            const requiredFields = ['id', 'name', 'birthDate', 'gender'];
            for (const member of importedData.familyMembers) {
                for (const field of requiredFields) {
                    if (!(field in member)) {
                        throw new Error(`Membro inválido: campo ${field} ausente`);
                    }
                }
            }
            
            // Replace current data
            familyData = importedData;
            isUserTree = true;
            localStorage.setItem('forestflow_userTree', 'true');
            saveToLocalStorage();
            
            // Re-render
            renderFamilyTree();
            populateSurnameFilter();
            populateParentSelects();
            
            alert('Árvore importada com sucesso!');
            console.log('Tree imported successfully');
        } catch (error) {
            console.error('Error importing tree:', error);
            alert('Erro ao importar árvore: ' + error.message);
        }
    };
    
    reader.readAsText(file);
    
    // Reset file input
    event.target.value = '';
}
