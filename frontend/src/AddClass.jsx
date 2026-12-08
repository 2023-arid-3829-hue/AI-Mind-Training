import React, { useState } from "react";

function AddClass() {
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);

  const [className, setClassName] = useState("");
  const [sectionName, setSectionName] = useState("");

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");

  function addClass() {
    if (!className.trim()) return;

    setClasses(prev => [
      ...prev,
      {
        id: Date.now(),
        name: className.trim(),
        sections: []
      }
    ]);

    setClassName("");
  }

  function addSection() {
    if (!sectionName.trim()) return;

    setSections(prev => [
      ...prev,
      {
        id: Date.now(),
        name: sectionName.trim()
      }
    ]);

    setSectionName("");
  }

  function assignSection() {
    if (!selectedClass || !selectedSection) return;

    const classId = Number(selectedClass);
    const sectionId = Number(selectedSection);

    setClasses(currentClasses => currentClasses.map(classItem => {
      if (classItem.id !== classId) return classItem;

      const sectionAlreadyAssigned = classItem.sections.includes(sectionId);
      if (sectionAlreadyAssigned) return classItem;

      return {
        ...classItem,
        sections: [...classItem.sections, sectionId],
      };
    }));

    setSelectedSection("");
  }

  function deleteClass(classId) {
    setClasses(currentClasses =>
      currentClasses.filter(classItem => classItem.id !== classId)
    );
  }

  function deleteSection(sectionId) {
    setSections(currentSections =>
      currentSections.filter(section => section.id !== sectionId)
    );

    setClasses(currentClasses => currentClasses.map(classItem => {
      const remainingSections = classItem.sections.filter(
        assignedSectionId => assignedSectionId !== sectionId
      );

      return { ...classItem, sections: remainingSections };
    }));
  }

  // Build a display-friendly version of the classes and their section names.
  const finalData = classes.map(classItem => {
    const assignedSectionNames = [];

    for (const sectionId of classItem.sections) {
      const section = sections.find(item => item.id === sectionId);

      if (section) {
        assignedSectionNames.push(section.name);
      }
    }

    return {
      id: classItem.id,
      className: classItem.name,
      sections: assignedSectionNames,
    };
  });

  return (
    <>
      <h2>Add Class</h2>

      <label>
        Class name
        <input
          value={className}
          onChange={event => setClassName(event.target.value)}
          placeholder="Enter Class Name"
        />
      </label>

      <button type="button" onClick={addClass}>Add Class</button>

      <h2>Add Section</h2>

      <label>
        Section name
        <input
          value={sectionName}
          onChange={event => setSectionName(event.target.value)}
          placeholder="Enter Section Name"
        />
      </label>

      <button type="button" onClick={addSection}>Add Section</button>

      <h2>Assign Section to Class</h2>

      <select
        value={selectedClass}
        onChange={event => setSelectedClass(event.target.value)}
        aria-label="Select class"
      >
        <option value="">Select Class</option>

        {classes.map(cls => (
          <option key={cls.id} value={cls.id}>
            {cls.name}
          </option>
        ))}
      </select>

      <select
        value={selectedSection}
        onChange={event => setSelectedSection(event.target.value)}
        aria-label="Select section"
      >
        <option value="">Select Section</option>

        {sections.map(section => (
          <option key={section.id} value={section.id}>
            {section.name}
          </option>
        ))}
      </select>

      <button type="button" onClick={assignSection}>
        Assign Section
      </button>

      <h2>Final Data</h2>

      {finalData.map(item => (
        <div key={item.id}>
          <h3>{item.className}</h3>
          <p>
            Sections: {item.sections.join(", ") || "No Sections"}
          </p>
        </div>
      ))}

      <h2>All Classes</h2>

      {classes.map(cls => (
        <div key={cls.id}>
          {cls.name}
          <button type="button" onClick={() => deleteClass(cls.id)}>
            Delete
          </button>
        </div>
      ))}

      <h2>All Sections</h2>

      {sections.map(section => (
        <div key={section.id}>
          {section.name}
          <button type="button" onClick={() => deleteSection(section.id)}>
            Delete
          </button>
        </div>
      ))}
    </>
  );
}

export default AddClass;
