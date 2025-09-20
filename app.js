const STORAGE_KEY = "family-tree-state";

const createDefaultFamily = () => ({
  rootId: "person-nirmoy",
  people: {
    "person-nirmoy": {
      id: "person-nirmoy",
      name: "Nirmoy Sharma",
      birthYear: "1990",
      deathYear: "",
      gender: "male",
      note: "Digital illustrator who documents family stories.",
      fatherId: "person-vishnu",
      motherId: "person-mita",
      children: [],
    },
    "person-niky": {
      id: "person-niky",
      name: "Niky Sharma",
      birthYear: "1996",
      deathYear: "",
      gender: "female",
      note: "Lifestyle blogger living in Mumbai.",
      fatherId: "person-vishnu",
      motherId: "person-mita",
      children: [],
    },
    "person-vishnu": {
      id: "person-vishnu",
      name: "Vishnubhutan Sharma",
      birthYear: "1959",
      deathYear: "2018",
      gender: "male",
      note: "Loved long road trips and tending bonsai trees.",
      fatherId: "person-dorwan",
      motherId: "person-maureen",
      children: ["person-nirmoy", "person-niky"],
    },
    "person-mita": {
      id: "person-mita",
      name: "Mita Sen",
      birthYear: "1962",
      deathYear: "",
      gender: "female",
      note: "Classical dancer and community mentor.",
      fatherId: "person-peresh",
      motherId: "person-lita",
      children: ["person-nirmoy", "person-niky"],
    },
    "person-peresh": {
      id: "person-peresh",
      name: "Peresh Sen",
      birthYear: "1934",
      deathYear: "1999",
      gender: "male",
      note: "Founded the Sen tailoring shop in Kolkata.",
      fatherId: "person-matheen",
      motherId: "person-roba",
      children: ["person-mita"],
    },
    "person-lita": {
      id: "person-lita",
      name: "Lita Bose",
      birthYear: "1938",
      deathYear: "2008",
      gender: "female",
      note: "Kept a diary full of recipes and remedies.",
      fatherId: null,
      motherId: null,
      children: ["person-mita"],
    },
    "person-matheen": {
      id: "person-matheen",
      name: "Matheen Robo",
      birthYear: "1906",
      deathYear: "1982",
      gender: "male",
      note: "Worked the river docks through his twenties.",
      fatherId: null,
      motherId: null,
      children: ["person-peresh"],
    },
    "person-roba": {
      id: "person-roba",
      name: "Roba Sen",
      birthYear: "1910",
      deathYear: "1991",
      gender: "female",
      note: "Known for elaborate festive cooking.",
      fatherId: null,
      motherId: null,
      children: ["person-peresh"],
    },
    "person-dorwan": {
      id: "person-dorwan",
      name: "Dorwan Sen",
      birthYear: "1931",
      deathYear: "1986",
      gender: "male",
      note: "Station master who loved chess puzzles.",
      fatherId: null,
      motherId: null,
      children: ["person-vishnu"],
    },
    "person-maureen": {
      id: "person-maureen",
      name: "Maureen Roba",
      birthYear: "1934",
      deathYear: "2012",
      gender: "female",
      note: "Sang alto in the town choir for 40 years.",
      fatherId: null,
      motherId: null,
      children: ["person-vishnu"],
    },
  },
});

let family = loadFamily();
const appRoot = document.getElementById("app");
const modalRoot = document.getElementById("modal-root");
let activeKeydownHandler = null;

renderApp();

function loadFamily() {
  if (typeof window === "undefined" || !window.localStorage) {
    return createDefaultFamily();
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return createDefaultFamily();
    }

    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object" || !parsed.people) {
      return createDefaultFamily();
    }

    return migrateFamily(parsed);
  } catch (error) {
    console.error("Failed to load saved family data", error);
    return createDefaultFamily();
  }
}

function migrateFamily(state) {
  const next = { rootId: state.rootId || null, people: {} };
  const sourcePeople = state.people || {};
  Object.keys(sourcePeople).forEach((id) => {
    const person = sourcePeople[id];
    if (!person || typeof person !== "object") return;
    next.people[id] = {
      id,
      name: person.name || "Unnamed",
      birthYear: person.birthYear || "",
      deathYear: person.deathYear || "",
      gender: person.gender || "other",
      note: person.note || "",
      fatherId: person.fatherId ?? null,
      motherId: person.motherId ?? null,
      children: Array.isArray(person.children) ? [...new Set(person.children)] : [],
    };
  });
  return next.rootId && next.people[next.rootId] ? next : createDefaultFamily();
}

function persistFamily() {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(family));
  } catch (error) {
    console.error("Failed to persist family data", error);
  }
}

function updateFamily(mutator) {
  mutator(family);
  persistFamily();
  renderApp();
}

function renderApp() {
  if (!appRoot) return;
  appRoot.innerHTML = "";

  const header = document.createElement("div");
  header.className = "header";

  const title = document.createElement("h1");
  title.textContent = "Family Tree Builder";
  header.appendChild(title);

  const subtitle = document.createElement("p");
  subtitle.textContent =
    "Visualise your relatives, add new stories, and keep every generation connected.";
  header.appendChild(subtitle);

  const controls = document.createElement("div");
  controls.className = "controls";

  const addRootBtn = document.createElement("button");
  addRootBtn.textContent = family.rootId ? "Quick add relative" : "Create the first member";
  addRootBtn.addEventListener("click", () => {
    openPersonForm(
      family.rootId
        ? {
            mode: "create",
            relation: "child",
            targetId: family.rootId,
            parentRole: inferParentRole(family.people[family.rootId]),
            defaultGender: "other",
          }
        : { mode: "create", relation: "root", defaultGender: "other" }
    );
  });
  controls.appendChild(addRootBtn);

  const resetBtn = document.createElement("button");
  resetBtn.className = "secondary";
  resetBtn.textContent = "Reset to sample tree";
  resetBtn.addEventListener("click", () => {
    if (window.confirm("Replace your current tree with the sample data?")) {
      family = createDefaultFamily();
      persistFamily();
      renderApp();
    }
  });
  controls.appendChild(resetBtn);

  const exportBtn = document.createElement("button");
  exportBtn.className = "secondary";
  exportBtn.textContent = "Export JSON";
  exportBtn.addEventListener("click", exportFamily);
  controls.appendChild(exportBtn);

  header.appendChild(controls);
  appRoot.appendChild(header);

  const treeContainer = document.createElement("div");
  treeContainer.className = "family-tree";

  if (!family.rootId) {
    const hint = document.createElement("p");
    hint.className = "empty-hint";
    hint.textContent = "No relatives yet. Start by adding the first person to your tree.";
    treeContainer.appendChild(hint);
  } else {
    treeContainer.appendChild(renderPersonNode(family.rootId, "full", new Set()));
  }

  appRoot.appendChild(treeContainer);
}

function renderPersonNode(personId, mode, visited) {
  const person = family.people[personId];
  if (!person) {
    const missing = document.createElement("div");
    missing.className = "add-card";
    missing.textContent = "Person not found";
    return missing;
  }

  const wrapper = document.createElement("div");
  wrapper.className = `person-node mode-${mode}`;
  if (person.fatherId || person.motherId) {
    wrapper.classList.add("has-parents");
  }
  if (mode !== "ancestors" || person.children.length > 0) {
    wrapper.classList.add("has-children");
  }

  const nextVisited = new Set(visited);
  nextVisited.add(personId);

  if (mode !== "descendants") {
    const parentsRow = document.createElement("div");
    parentsRow.className = "parents-row";
    parentsRow.appendChild(
      renderParentSlot(person.fatherId, "father", person.id, nextVisited)
    );
    parentsRow.appendChild(
      renderParentSlot(person.motherId, "mother", person.id, nextVisited)
    );
    wrapper.appendChild(parentsRow);
  }

  wrapper.appendChild(renderPersonCard(person, mode));

  if (mode !== "ancestors") {
    const childrenRow = document.createElement("div");
    childrenRow.className = "children-row";
    person.children
      .map((childId) => family.people[childId])
      .filter(Boolean)
      .forEach((child) => {
        const branch = renderPersonNode(child.id, "descendants", nextVisited);
        childrenRow.appendChild(branch);
      });

    const addChild = createAddCard("Add child", () =>
      openPersonForm({
        mode: "create",
        relation: "child",
        targetId: person.id,
        parentRole: inferParentRole(person),
        defaultGender: "other",
      })
    );
    childrenRow.appendChild(addChild);
    wrapper.appendChild(childrenRow);
  }

  return wrapper;
}

function renderParentSlot(parentId, relation, childId, visited) {
  if (parentId && family.people[parentId]) {
    return renderPersonNode(parentId, "ancestors", visited);
  }

  return createAddCard(`Add ${relation}`, () =>
    openPersonForm({
      mode: "create",
      relation,
      targetId: childId,
      defaultGender: relation === "father" ? "male" : relation === "mother" ? "female" : "other",
    })
  );
}

function renderPersonCard(person, mode) {
  const card = document.createElement("div");
  card.className = "person-card";

  const header = document.createElement("div");
  header.className = "header";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  if (person.gender === "female") {
    avatar.classList.add("female");
  } else if (person.gender !== "male") {
    avatar.classList.add("other");
  }
  avatar.textContent = initialsFor(person.name);

  const heading = document.createElement("div");

  const nameEl = document.createElement("h3");
  nameEl.textContent = person.name || "Unnamed";
  heading.appendChild(nameEl);

  const years = document.createElement("div");
  years.className = "years";
  years.textContent = formatYears(person.birthYear, person.deathYear);
  heading.appendChild(years);

  header.appendChild(avatar);
  header.appendChild(heading);
  card.appendChild(header);

  const badges = document.createElement("div");
  badges.className = "badges";
  const relationBadge = document.createElement("span");
  relationBadge.className = "badge";
  relationBadge.textContent = labelForGender(person.gender);
  badges.appendChild(relationBadge);
  if (person.id === family.rootId) {
    const rootBadge = document.createElement("span");
    rootBadge.className = "badge";
    rootBadge.textContent = "Tree focus";
    badges.appendChild(rootBadge);
  }
  card.appendChild(badges);

  if (person.note) {
    const note = document.createElement("div");
    note.className = "note";
    note.textContent = person.note;
    card.appendChild(note);
  }

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const editBtn = document.createElement("button");
  editBtn.textContent = "Edit";
  editBtn.className = "primary";
  editBtn.addEventListener("click", () =>
    openPersonForm({ mode: "edit", personId: person.id, defaultGender: person.gender })
  );
  actions.appendChild(editBtn);

  if (mode !== "ancestors") {
    const addChildBtn = document.createElement("button");
    addChildBtn.textContent = "Add child";
    addChildBtn.addEventListener("click", () =>
      openPersonForm({
        mode: "create",
        relation: "child",
        targetId: person.id,
        parentRole: inferParentRole(person),
        defaultGender: "other",
      })
    );
    actions.appendChild(addChildBtn);
  }

  if (!person.fatherId) {
    const addFather = document.createElement("button");
    addFather.textContent = "Add father";
    addFather.addEventListener("click", () =>
      openPersonForm({
        mode: "create",
        relation: "father",
        targetId: person.id,
        defaultGender: "male",
      })
    );
    actions.appendChild(addFather);
  }

  if (!person.motherId) {
    const addMother = document.createElement("button");
    addMother.textContent = "Add mother";
    addMother.addEventListener("click", () =>
      openPersonForm({
        mode: "create",
        relation: "mother",
        targetId: person.id,
        defaultGender: "female",
      })
    );
    actions.appendChild(addMother);
  }

  card.appendChild(actions);

  return card;
}

function createAddCard(label, onClick) {
  const card = document.createElement("div");
  card.className = "add-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  const plus = document.createElement("span");
  plus.textContent = "+";
  const text = document.createElement("div");
  text.textContent = label;
  card.appendChild(plus);
  card.appendChild(text);
  card.addEventListener("click", onClick);
  card.addEventListener("keypress", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick();
    }
  });
  return card;
}

function initialsFor(name) {
  if (!name) return "?";
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatYears(birth, death) {
  if (!birth && !death) return "";
  if (birth && death) return `${birth} – ${death}`;
  if (birth) return `b. ${birth}`;
  return `d. ${death}`;
}

function labelForGender(gender) {
  switch (gender) {
    case "male":
      return "Male";
    case "female":
      return "Female";
    default:
      return "Family";
  }
}

function inferParentRole(person) {
  if (!person) return "none";
  if (person.gender === "male") return "father";
  if (person.gender === "female") return "mother";
  return "none";
}

function openPersonForm(config) {
  if (!modalRoot) return;
  modalRoot.innerHTML = "";

  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";

  const modal = document.createElement("div");
  modal.className = "modal";

  const title = document.createElement("h2");
  title.textContent = config.mode === "edit" ? "Edit family member" : "Add family member";
  modal.appendChild(title);

  const form = document.createElement("form");
  modal.appendChild(form);

  const person = config.mode === "edit" ? family.people[config.personId] : null;

  const nameLabel = document.createElement("label");
  nameLabel.textContent = "Full name";
  const nameInput = document.createElement("input");
  nameInput.required = true;
  nameInput.placeholder = "e.g. Rina Sharma";
  nameInput.value = person?.name ?? "";
  nameLabel.appendChild(nameInput);
  form.appendChild(nameLabel);

  const row = document.createElement("div");
  row.className = "form-row";

  const birthLabel = document.createElement("label");
  birthLabel.textContent = "Birth year";
  const birthInput = document.createElement("input");
  birthInput.type = "text";
  birthInput.inputMode = "numeric";
  birthInput.placeholder = "e.g. 1972";
  birthInput.value = person?.birthYear ?? "";
  birthLabel.appendChild(birthInput);
  row.appendChild(birthLabel);

  const deathLabel = document.createElement("label");
  deathLabel.textContent = "Death year";
  const deathInput = document.createElement("input");
  deathInput.type = "text";
  deathInput.inputMode = "numeric";
  deathInput.placeholder = "e.g. 2021";
  deathInput.value = person?.deathYear ?? "";
  deathLabel.appendChild(deathInput);
  row.appendChild(deathLabel);

  form.appendChild(row);

  const genderLabel = document.createElement("label");
  genderLabel.textContent = "Gender";
  const genderSelect = document.createElement("select");
  const genderOptions = [
    { value: "male", text: "Male" },
    { value: "female", text: "Female" },
    { value: "other", text: "Unspecified" },
  ];
  const defaultGender = person?.gender ?? config.defaultGender ?? "other";
  genderOptions.forEach((option) => {
    const opt = document.createElement("option");
    opt.value = option.value;
    opt.textContent = option.text;
    if (defaultGender === option.value) {
      opt.selected = true;
    }
    genderSelect.appendChild(opt);
  });
  genderLabel.appendChild(genderSelect);
  form.appendChild(genderLabel);

  if (config.mode === "create" && config.relation === "child") {
    const relationLabel = document.createElement("label");
    relationLabel.textContent = "How is the selected person related to this child?";
    const relationSelect = document.createElement("select");
    [
      { value: "father", text: "They are the child's father" },
      { value: "mother", text: "They are the child's mother" },
      { value: "none", text: "Another guardian/relative" },
    ].forEach((option) => {
      const opt = document.createElement("option");
      opt.value = option.value;
      opt.textContent = option.text;
      if (option.value === (config.parentRole || "none")) {
        opt.selected = true;
      }
      relationSelect.appendChild(opt);
    });
    relationLabel.appendChild(relationSelect);
    form.appendChild(relationLabel);
    config.relationSelect = relationSelect;
  }

  const noteLabel = document.createElement("label");
  noteLabel.textContent = "Notes";
  const noteInput = document.createElement("textarea");
  noteInput.placeholder = "Share a memory, occupation, or anything you wish.";
  noteInput.value = person?.note ?? "";
  noteLabel.appendChild(noteInput);
  form.appendChild(noteLabel);

  const actions = document.createElement("div");
  actions.className = "actions";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "secondary";
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", closeModal);
  actions.appendChild(cancelBtn);

  const submitBtn = document.createElement("button");
  submitBtn.type = "submit";
  submitBtn.textContent = config.mode === "edit" ? "Save changes" : "Add member";
  actions.appendChild(submitBtn);

  form.appendChild(actions);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const payload = {
      name: nameInput.value.trim(),
      birthYear: birthInput.value.trim(),
      deathYear: deathInput.value.trim(),
      gender: genderSelect.value,
      note: noteInput.value.trim(),
    };
    if (!payload.name) {
      nameInput.focus();
      return;
    }

    if (config.mode === "edit" && config.personId) {
      updateFamily((draft) => {
        const target = draft.people[config.personId];
        if (!target) return;
        target.name = payload.name;
        target.birthYear = payload.birthYear;
        target.deathYear = payload.deathYear;
        target.gender = payload.gender;
        target.note = payload.note;
      });
    } else if (config.mode === "create") {
      const parentRelation =
        config.relation === "child" && config.relationSelect
          ? config.relationSelect.value
          : config.relation;
      addNewPerson(payload, config.relation, config.targetId, parentRelation);
    }

    closeModal();
  });

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      closeModal();
    }
  };
  activeKeydownHandler = handleKeyDown;
  window.addEventListener("keydown", handleKeyDown);

  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) {
      closeModal();
    }
  });

  backdrop.appendChild(modal);
  modalRoot.appendChild(backdrop);
  nameInput.focus();
}

function closeModal() {
  if (!modalRoot) return;
  modalRoot.innerHTML = "";
  if (activeKeydownHandler) {
    window.removeEventListener("keydown", activeKeydownHandler);
    activeKeydownHandler = null;
  }
}

function addNewPerson(payload, relation, targetId, parentLink) {
  const id = generateId();
  const newPerson = {
    id,
    name: payload.name,
    birthYear: payload.birthYear,
    deathYear: payload.deathYear,
    gender: payload.gender,
    note: payload.note,
    fatherId: null,
    motherId: null,
    children: [],
  };

  updateFamily((draft) => {
    draft.people[id] = newPerson;

    if (relation === "root" || !draft.rootId) {
      draft.rootId = id;
    }

    if (!targetId) {
      return;
    }

    const target = draft.people[targetId];
    if (!target) {
      return;
    }

    switch (relation) {
      case "father":
        target.fatherId = id;
        ensureChildLink(draft.people, id, targetId);
        break;
      case "mother":
        target.motherId = id;
        ensureChildLink(draft.people, id, targetId);
        break;
      case "child":
        ensureChildLink(draft.people, targetId, id);
        if (parentLink === "father") {
          draft.people[id].fatherId = targetId;
        } else if (parentLink === "mother") {
          draft.people[id].motherId = targetId;
        }
        break;
      default:
        break;
    }
  });
}

function ensureChildLink(people, parentId, childId) {
  const parent = people[parentId];
  if (!parent) return;
  if (!parent.children.includes(childId)) {
    parent.children.push(childId);
  }
}

function exportFamily() {
  const blob = new Blob([JSON.stringify(family, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "family-tree.json";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function generateId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `person-${crypto.randomUUID()}`;
  }
  return `person-${Math.random().toString(36).slice(2, 10)}`;
}
