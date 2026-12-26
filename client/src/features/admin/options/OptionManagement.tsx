"use client";

import { useEffect, useState } from "react";
import styles from "./OptionManagement.module.css";

import {
  getAdminOptionGroups,
  createAdminOptionGroup,
  updateAdminOptionGroup,
  deleteAdminOptionGroup,
  createAdminOptionItem,
  updateAdminOptionItem,
  deleteAdminOptionItem,
} from "@/lib/api/adminOptionApi";

import { validateOptionGroupInput } from "./optionGroupValidation";
import { mockMenuItems } from "@/data/mockMenuData";

import type {
  OptionGroup,
  OptionItem,
  OptionSelectionType,
} from "@/types/menu.types";

import type { OptionManagementError } from "@/types/admin.types";

const RESTAURANT_ID = "restaurant-1";

const OptionManagement = () => {
  // -----------------------------
  // Option Group list state
  // -----------------------------
  const [optionGroups, setOptionGroups] = useState<OptionGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [operationError, setOperationError] =
    useState<OptionManagementError | null>(null);

  // -----------------------------
  // Load Option Groups
  // -----------------------------
  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        setIsLoading(true);
        setErrorMessage(null);

        const data = await getAdminOptionGroups(RESTAURANT_ID);

        if (cancelled) return;

        setOptionGroups(data);
      } catch (error) {
        if (cancelled) return;

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Failed to load option groups.",
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  // -----------------------------
  // Temporary Menu assignment state
  // Day 4: Backend integration
  // -----------------------------
  const [menuAssignments, setMenuAssignments] = useState<
    Record<string, string[]>
  >({
    "option-group-1": ["menu-1", "menu-2", "menu-4"],
    "option-group-2": ["menu-1", "menu-2"],
    "option-group-3": ["menu-4"],
  });

  // -----------------------------
  // Add Option Group state
  // -----------------------------
  const [name, setName] = useState("");

  const [selectionType, setSelectionType] =
    useState<OptionSelectionType>("SINGLE");

  const [isRequired, setIsRequired] = useState(false);
  const [minSelection, setMinSelection] = useState(0);
  const [maxSelection, setMaxSelection] = useState(1);

  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // -----------------------------
  // Edit Option Group state
  // -----------------------------
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const [editSelectionType, setEditSelectionType] =
    useState<OptionSelectionType>("SINGLE");

  const [editIsRequired, setEditIsRequired] = useState(false);
  const [editMinSelection, setEditMinSelection] = useState(0);
  const [editMaxSelection, setEditMaxSelection] = useState(1);

  // -----------------------------
  // Add Option Item state
  // -----------------------------
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [isCreatingItem, setIsCreatingItem] = useState(false);

  // -----------------------------
  // Delete Option Item state
  // -----------------------------
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);

  // -----------------------------
  // Edit Option Item state
  // -----------------------------
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  const [editItemName, setEditItemName] = useState("");
  const [editItemPrice, setEditItemPrice] = useState("");
  const [isUpdatingItem, setIsUpdatingItem] = useState(false);

  // -----------------------------
  // Add Option Group (POST)
  // -----------------------------
  const handleAddOptionGroup = async () => {
    if (isCreating) return;

    setOperationError(null);

    const input = {
      name: name.trim(),
      selectionType,
      isRequired,
      minSelection,
      maxSelection,
    };

    const validationError = validateOptionGroupInput(input);

    if (validationError !== null) {
      setOperationError({
        scope: "createGroup",
        message: validationError,
      });

      return;
    }

    setIsCreating(true);

    try {
      const createdGroup = await createAdminOptionGroup(RESTAURANT_ID, input);

      setOptionGroups((prev) => [
        ...prev,
        {
          ...createdGroup,
          optionItems: [],
        },
      ]);

      setMenuAssignments((prev) => ({
        ...prev,
        [createdGroup.id]: [],
      }));

      setName("");
      setSelectionType("SINGLE");
      setIsRequired(false);
      setMinSelection(0);
      setMaxSelection(1);
    } catch (error) {
      setOperationError({
        scope: "createGroup",
        message:
          error instanceof Error
            ? error.message
            : "Failed to create option group.",
      });
    } finally {
      setIsCreating(false);
    }
  };

  // -----------------------------
  // Start Option Group edit
  // -----------------------------
  const handleStartEdit = (group: OptionGroup) => {
    if (isUpdating || deletingId !== null) return;

    setOperationError(null);

    setEditingId(group.id);
    setEditName(group.name);
    setEditSelectionType(group.selectionType);
    setEditIsRequired(group.isRequired);
    setEditMinSelection(group.minSelection);
    setEditMaxSelection(group.maxSelection);
  };

  // -----------------------------
  // Save Option Group edit (PATCH)
  // -----------------------------
  const handleSaveEdit = async (id: string) => {
    if (isUpdating || deletingId !== null) return;

    setOperationError(null);

    const input = {
      name: editName.trim(),
      selectionType: editSelectionType,
      isRequired: editIsRequired,
      minSelection: editMinSelection,
      maxSelection: editMaxSelection,
    };

    const validationError = validateOptionGroupInput(input);

    if (validationError !== null) {
      setOperationError({
        scope: "updateGroup",
        groupId: id,
        message: validationError,
      });

      return;
    }

    setIsUpdating(true);

    try {
      const updatedGroup = await updateAdminOptionGroup(
        RESTAURANT_ID,
        id,
        input,
      );

      setOptionGroups((prev) =>
        prev.map((group) =>
          group.id === id
            ? {
                ...group,
                ...updatedGroup,
                optionItems: group.optionItems,
              }
            : group,
        ),
      );

      setEditingId(null);
      setEditName("");
      setEditSelectionType("SINGLE");
      setEditIsRequired(false);
      setEditMinSelection(0);
      setEditMaxSelection(1);
    } catch (error) {
      setOperationError({
        scope: "updateGroup",
        groupId: id,
        message:
          error instanceof Error
            ? error.message
            : "Failed to update option group.",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // -----------------------------
  // Cancel Option Group edit
  // -----------------------------
  const handleCancelEdit = () => {
    if (isUpdating) return;

    setOperationError((prev) =>
      prev?.scope === "updateGroup" && prev.groupId === editingId ? null : prev,
    );

    setEditingId(null);
    setEditName("");
    setEditSelectionType("SINGLE");
    setEditIsRequired(false);
    setEditMinSelection(0);
    setEditMaxSelection(1);
  };

  // -----------------------------
  // Delete Option Group (DELETE)
  // -----------------------------
  const handleDeleteOptionGroup = async (id: string) => {
    if (
      deletingId !== null ||
      isUpdating ||
      deletingItemId !== null ||
      isUpdatingItem ||
      isCreatingItem
    )
      return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this option group?",
    );

    if (!confirmed) return;

    setOperationError(null);
    setDeletingId(id);

    try {
      await deleteAdminOptionGroup(RESTAURANT_ID, id);

      setOptionGroups((prev) => prev.filter((group) => group.id !== id));

      setMenuAssignments((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });

      if (editingId === id) {
        setEditingId(null);
      }
    } catch (error) {
      setOperationError({
        scope: "deleteGroup",
        groupId: id,
        message:
          error instanceof Error
            ? error.message
            : "Failed to delete option group.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  // -----------------------------
  // Add Option Item (POST)
  // -----------------------------
  const handleAddOptionItem = async (optionGroupId: string) => {
    if (isCreatingItem) return;

    setOperationError(null);

    if (!newItemName.trim()) {
      setOperationError({
        scope: "createItem",
        groupId: optionGroupId,
        message: "Option name is required.",
      });

      return;
    }

    const additionalPriceInCents = Math.round(Number(newItemPrice) * 100);

    if (
      !Number.isSafeInteger(additionalPriceInCents) ||
      additionalPriceInCents < 0
    ) {
      setOperationError({
        scope: "createItem",
        groupId: optionGroupId,
        message: "Invalid additional price.",
      });

      return;
    }

    setIsCreatingItem(true);

    try {
      const createdItem = await createAdminOptionItem(
        RESTAURANT_ID,
        optionGroupId,
        {
          name: newItemName.trim(),
          additionalPrice: additionalPriceInCents,
        },
      );

      setOptionGroups((prev) =>
        prev.map((group) =>
          group.id === optionGroupId
            ? {
                ...group,
                optionItems: [...group.optionItems, createdItem],
              }
            : group,
        ),
      );

      setNewItemName("");
      setNewItemPrice("");
    } catch (error) {
      setOperationError({
        scope: "createItem",
        groupId: optionGroupId,
        message:
          error instanceof Error
            ? error.message
            : "Failed to create option item.",
      });
    } finally {
      setIsCreatingItem(false);
    }
  };

  // -----------------------------
  // Start Option Item edit
  // -----------------------------
  const handleStartItemEdit = (item: OptionItem) => {
    if (isUpdatingItem || deletingItemId !== null || deletingId !== null)
      return;

    setOperationError(null);

    setEditingItemId(item.id);
    setEditItemName(item.name);
    setEditItemPrice((item.additionalPrice / 100).toFixed(2));
  };

  // -----------------------------
  // Save Option Item edit (PATCH)
  // -----------------------------
  const handleSaveItemEdit = async (
    optionGroupId: string,
    optionItemId: string,
  ) => {
    if (isUpdatingItem || deletingItemId !== null || deletingId !== null)
      return;

    setOperationError(null);

    if (!editItemName.trim()) {
      setOperationError({
        scope: "updateItem",
        groupId: optionGroupId,
        itemId: optionItemId,
        message: "Option name is required.",
      });

      return;
    }

    const additionalPriceInCents = Math.round(Number(editItemPrice) * 100);

    if (
      !Number.isSafeInteger(additionalPriceInCents) ||
      additionalPriceInCents < 0
    ) {
      setOperationError({
        scope: "updateItem",
        groupId: optionGroupId,
        itemId: optionItemId,
        message: "Invalid additional price.",
      });

      return;
    }

    setIsUpdatingItem(true);

    try {
      const updatedItem = await updateAdminOptionItem(
        RESTAURANT_ID,
        optionGroupId,
        optionItemId,
        {
          name: editItemName.trim(),
          additionalPrice: additionalPriceInCents,
        },
      );

      setOptionGroups((prev) =>
        prev.map((group) =>
          group.id === optionGroupId
            ? {
                ...group,
                optionItems: group.optionItems.map((item) =>
                  item.id === optionItemId ? updatedItem : item,
                ),
              }
            : group,
        ),
      );

      setEditingItemId(null);
      setEditItemName("");
      setEditItemPrice("");
    } catch (error) {
      setOperationError({
        scope: "updateItem",
        groupId: optionGroupId,
        itemId: optionItemId,
        message:
          error instanceof Error
            ? error.message
            : "Failed to update option item.",
      });
    } finally {
      setIsUpdatingItem(false);
    }
  };

  // -----------------------------
  // Cancel Option Item edit
  // -----------------------------
  const handleCancelItemEdit = () => {
    if (isUpdatingItem) return;

    setOperationError((prev) =>
      prev?.scope === "updateItem" && prev.itemId === editingItemId
        ? null
        : prev,
    );

    setEditingItemId(null);
    setEditItemName("");
    setEditItemPrice("");
  };

  // -----------------------------
  // Delete Option Item (DELETE)
  // -----------------------------
  const handleDeleteOptionItem = async (
    optionGroupId: string,
    optionItemId: string,
  ) => {
    if (deletingItemId !== null || isUpdatingItem || deletingId !== null)
      return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this option?",
    );

    if (!confirmed) return;

    setOperationError(null);
    setDeletingItemId(optionItemId);

    try {
      await deleteAdminOptionItem(RESTAURANT_ID, optionGroupId, optionItemId);

      setOptionGroups((prev) =>
        prev.map((group) =>
          group.id === optionGroupId
            ? {
                ...group,
                optionItems: group.optionItems.filter(
                  (item) => item.id !== optionItemId,
                ),
              }
            : group,
        ),
      );
    } catch (error) {
      setOperationError({
        scope: "deleteItem",
        groupId: optionGroupId,
        itemId: optionItemId,
        message:
          error instanceof Error
            ? error.message
            : "Failed to delete option item.",
      });
    } finally {
      setDeletingItemId(null);
    }
  };

  // -----------------------------
  // Attach / Detach Menu Item
  // Day 4: Backend integration
  // -----------------------------
  const handleToggleMenuAssignment = (
    optionGroupId: string,
    menuItemId: string,
  ) => {
    setMenuAssignments((prev) => {
      const assignedMenuIds = prev[optionGroupId] ?? [];
      const isAssigned = assignedMenuIds.includes(menuItemId);

      return {
        ...prev,
        [optionGroupId]: isAssigned
          ? assignedMenuIds.filter((id) => id !== menuItemId)
          : [...assignedMenuIds, menuItemId],
      };
    });
  };

  // -----------------------------
  // Render scoped operation error
  // -----------------------------
  const renderOperationError = (
    scope: OptionManagementError["scope"],
    groupId?: string,
    itemId?: string,
  ) => {
    if (
      !operationError ||
      operationError.scope !== scope ||
      operationError.groupId !== groupId ||
      operationError.itemId !== itemId
    ) {
      return null;
    }

    return (
      <p className={styles.errorMessage} role="alert">
        {operationError.message}
      </p>
    );
  };

  // =============================
  // JSX Rendering
  // =============================

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Option Management</h1>

        <p className={styles.pageDescription}>
          Manage option groups, option items and menu assignments.
        </p>
      </header>

      {/* Page Feedback Messages */}
      {isLoading && (
        <p className={styles.loadingMessage}>Loading option groups...</p>
      )}

      {errorMessage && (
        <p className={styles.errorMessage} role="alert">
          {errorMessage}
        </p>
      )}

      {/* =============================
          Add Option Group
          ============================= */}

      <section className={styles.formCard}>
        <h2 className={styles.sectionTitle}>Add Option Group</h2>

        <div className={styles.formGrid}>
          {/* Group Name */}
          <label className={styles.formField}>
            <span className={styles.fieldLabel}>Group Name</span>

            <input
              className={styles.input}
              type="text"
              placeholder="Enter group name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          {/* Selection Type */}
          <label className={styles.formField}>
            <span className={styles.fieldLabel}>Selection Type</span>

            <select
              className={styles.input}
              value={selectionType}
              onChange={(event) => {
                const type = event.target.value as OptionSelectionType;

                setSelectionType(type);

                if (type === "SINGLE") {
                  setMaxSelection(1);

                  if (minSelection > 1) {
                    setMinSelection(1);
                  }
                }
              }}
            >
              <option value="SINGLE">Single</option>
              <option value="MULTIPLE">Multiple</option>
            </select>
          </label>

          {/* Min Selection */}
          <label className={styles.formField}>
            <span className={styles.fieldLabel}>Min Selection</span>

            <input
              className={styles.input}
              type="number"
              min="0"
              max={selectionType === "SINGLE" ? 1 : undefined}
              value={minSelection}
              onChange={(event) => setMinSelection(Number(event.target.value))}
            />
          </label>

          {/* Max Selection */}
          <label className={styles.formField}>
            <span className={styles.fieldLabel}>Max Selection</span>

            <input
              className={styles.input}
              type="number"
              min="1"
              max={selectionType === "SINGLE" ? 1 : undefined}
              value={maxSelection}
              onChange={(event) => setMaxSelection(Number(event.target.value))}
              disabled={selectionType === "SINGLE"}
            />
          </label>
        </div>

        {/* Required */}
        <label className={styles.checkboxLabel}>
          <input
            className={styles.checkbox}
            type="checkbox"
            checked={isRequired}
            onChange={(event) => {
              const required = event.target.checked;

              setIsRequired(required);

              if (required && minSelection === 0) {
                setMinSelection(1);
              }

              if (!required) {
                setMinSelection(0);
              }
            }}
          />
          Required option group
        </label>

        {/* Add Group Button */}
        <div className={styles.formActions}>
          <button
            className={styles.primaryButton}
            type="button"
            onClick={handleAddOptionGroup}
            disabled={isCreating}
          >
            {isCreating ? "Creating..." : "+ Add Option Group"}
          </button>
        </div>

        {renderOperationError("createGroup")}
      </section>

      {/* =============================
          Option Group List
          ============================= */}

      {optionGroups.map((group) => {
        const groupItems = group.optionItems;
        const assignedMenuIds = menuAssignments[group.id] ?? [];

        return (
          <div key={group.id} className={styles.groupCard}>
            {editingId === group.id ? (
              <div className={styles.groupEditForm}>
                <h2 className={styles.sectionTitle}>Edit Option Group</h2>

                <p className={styles.subsectionDescription}>
                  Update the option group configuration.
                </p>

                <div className={styles.formGrid}>
                  {/* Group Name */}
                  <label className={styles.formField}>
                    <span className={styles.fieldLabel}>Group Name</span>

                    <input
                      className={styles.input}
                      type="text"
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      disabled={isUpdating}
                    />
                  </label>

                  {/* Selection Type */}
                  <label className={styles.formField}>
                    <span className={styles.fieldLabel}>Selection Type</span>

                    <select
                      className={styles.input}
                      value={editSelectionType}
                      disabled={isUpdating}
                      onChange={(event) => {
                        const type = event.target.value as OptionSelectionType;

                        setEditSelectionType(type);

                        if (type === "SINGLE") {
                          setEditMaxSelection(1);

                          if (editMinSelection > 1) {
                            setEditMinSelection(1);
                          }
                        }
                      }}
                    >
                      <option value="SINGLE">Single</option>
                      <option value="MULTIPLE">Multiple</option>
                    </select>
                  </label>

                  {/* Min Selection */}
                  <label className={styles.formField}>
                    <span className={styles.fieldLabel}>Min Selection</span>

                    <input
                      className={styles.input}
                      type="number"
                      min="0"
                      max={editSelectionType === "SINGLE" ? 1 : undefined}
                      value={editMinSelection}
                      disabled={isUpdating}
                      onChange={(event) =>
                        setEditMinSelection(Number(event.target.value))
                      }
                    />
                  </label>

                  {/* Max Selection */}
                  <label className={styles.formField}>
                    <span className={styles.fieldLabel}>Max Selection</span>

                    <input
                      className={styles.input}
                      type="number"
                      min="1"
                      max={editSelectionType === "SINGLE" ? 1 : undefined}
                      value={editMaxSelection}
                      disabled={isUpdating || editSelectionType === "SINGLE"}
                      onChange={(event) =>
                        setEditMaxSelection(Number(event.target.value))
                      }
                    />
                  </label>
                </div>

                {/* Required */}
                <label className={styles.checkboxLabel}>
                  <input
                    className={styles.checkbox}
                    type="checkbox"
                    checked={editIsRequired}
                    disabled={isUpdating}
                    onChange={(event) => {
                      const required = event.target.checked;

                      setEditIsRequired(required);

                      if (required && editMinSelection === 0) {
                        setEditMinSelection(1);
                      }

                      if (!required) {
                        setEditMinSelection(0);
                      }
                    }}
                  />
                  Required option group
                </label>

                {/* Edit Actions */}
                <div className={styles.formActions}>
                  <button
                    className={styles.secondaryButton}
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={isUpdating}
                  >
                    Cancel
                  </button>

                  <button
                    className={styles.primaryButton}
                    type="button"
                    onClick={() => handleSaveEdit(group.id)}
                    disabled={isUpdating}
                  >
                    {isUpdating ? "Saving..." : "Save Changes"}
                  </button>
                </div>

                {renderOperationError("updateGroup", group.id)}
              </div>
            ) : (
              <>
                {/* =============================
                    Option Group Header
                    ============================= */}

                <div className={styles.groupHeader}>
                  <h2 className={styles.groupTitle}>{group.name}</h2>

                  <div className={styles.groupActions}>
                    <button
                      className={styles.secondaryButton}
                      type="button"
                      onClick={() => handleStartEdit(group)}
                      disabled={isUpdating || deletingId !== null}
                    >
                      Edit
                    </button>

                    <button
                      className={styles.dangerButton}
                      type="button"
                      onClick={() => handleDeleteOptionGroup(group.id)}
                      disabled={
                        isUpdating ||
                        deletingId !== null ||
                        deletingItemId !== null ||
                        isUpdatingItem ||
                        isCreatingItem
                      }
                    >
                      {deletingId === group.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>

                {renderOperationError("deleteGroup", group.id)}

                {/* =============================
                    Option Group Configuration
                    ============================= */}

                <div className={styles.groupConfig}>
                  <div className={styles.configItem}>
                    <span className={styles.configLabel}>Selection Type</span>

                    <span className={styles.configValue}>
                      {group.selectionType === "SINGLE" ? "Single" : "Multiple"}
                    </span>
                  </div>

                  <div className={styles.configItem}>
                    <span className={styles.configLabel}>Required</span>

                    <span className={styles.configValue}>
                      {group.isRequired ? "Yes" : "No"}
                    </span>
                  </div>

                  <div className={styles.configItem}>
                    <span className={styles.configLabel}>Min Selection</span>

                    <span className={styles.configValue}>
                      {group.minSelection}
                    </span>
                  </div>

                  <div className={styles.configItem}>
                    <span className={styles.configLabel}>Max Selection</span>

                    <span className={styles.configValue}>
                      {group.maxSelection}
                    </span>
                  </div>
                </div>

                {/* =============================
                    Assigned Menus
                    Day 4: Backend integration
                    ============================= */}

                <section className={styles.assignmentSection}>
                  <div className={styles.assignmentHeader}>
                    <h3 className={styles.subsectionTitle}>Assigned Menus</h3>

                    <span className={styles.assignmentCount}>
                      {assignedMenuIds.length} assigned
                    </span>
                  </div>

                  <p className={styles.subsectionDescription}>
                    Select the menu items that use this option group.
                  </p>

                  <div className={styles.assignmentGrid}>
                    {mockMenuItems.map((menuItem) => {
                      const isAssigned = assignedMenuIds.includes(menuItem.id);

                      return (
                        <label
                          key={menuItem.id}
                          className={`${styles.assignmentItem} ${
                            isAssigned ? styles.assignmentItemSelected : ""
                          }`}
                        >
                          <input
                            className={styles.checkbox}
                            type="checkbox"
                            checked={isAssigned}
                            onChange={() =>
                              handleToggleMenuAssignment(group.id, menuItem.id)
                            }
                          />

                          <span>{menuItem.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </section>

                {/* Option Items Header */}
                <div className={styles.optionHeader}>
                  <h3 className={styles.subsectionTitle}>Option Items</h3>

                  <span className={styles.assignmentCount}>
                    {groupItems.length} options
                  </span>
                </div>

                <p className={styles.subsectionDescription}>
                  Manage available options and additional prices.
                </p>

                {/* Add Option Item */}
                <div className={styles.optionAddForm}>
                  <label className={styles.formField}>
                    <span className={styles.fieldLabel}>Option Name</span>

                    <input
                      className={styles.input}
                      type="text"
                      placeholder="Enter option name"
                      value={newItemName}
                      onChange={(event) => setNewItemName(event.target.value)}
                      disabled={isCreatingItem}
                    />
                  </label>

                  <label className={styles.formField}>
                    <span className={styles.fieldLabel}>
                      Additional Price ($)
                    </span>

                    <input
                      className={styles.input}
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={newItemPrice}
                      onChange={(event) => setNewItemPrice(event.target.value)}
                      disabled={isCreatingItem}
                    />
                  </label>

                  <button
                    className={styles.primaryButton}
                    type="button"
                    onClick={() => handleAddOptionItem(group.id)}
                    disabled={isCreatingItem}
                  >
                    {isCreatingItem ? "Adding..." : "+ Add Option"}
                  </button>
                </div>

                {renderOperationError("createItem", group.id)}

                {/* Option Item List */}
                {groupItems.length > 0 ? (
                  groupItems.map((item) => (
                    <div key={item.id} className={styles.optionItem}>
                      {editingItemId === item.id ? (
                        <div className={styles.optionEditForm}>
                          <h4 className={styles.subsectionTitle}>
                            Edit Option Item
                          </h4>

                          <div className={styles.optionEditGrid}>
                            {/* Option Name */}
                            <label className={styles.formField}>
                              <span className={styles.fieldLabel}>
                                Option Name
                              </span>

                              <input
                                className={styles.input}
                                type="text"
                                value={editItemName}
                                onChange={(event) =>
                                  setEditItemName(event.target.value)
                                }
                                disabled={isUpdatingItem}
                              />
                            </label>

                            {/* Additional Price */}
                            <label className={styles.formField}>
                              <span className={styles.fieldLabel}>
                                Additional Price ($)
                              </span>

                              <input
                                className={styles.input}
                                type="number"
                                step="0.01"
                                min="0"
                                value={editItemPrice}
                                onChange={(event) =>
                                  setEditItemPrice(event.target.value)
                                }
                                disabled={isUpdatingItem}
                              />
                            </label>
                          </div>

                          {/* Edit Actions */}
                          <div className={styles.optionEditActions}>
                            <button
                              className={styles.secondaryButton}
                              type="button"
                              onClick={handleCancelItemEdit}
                              disabled={isUpdatingItem}
                            >
                              Cancel
                            </button>

                            <button
                              className={styles.primaryButton}
                              type="button"
                              onClick={() =>
                                handleSaveItemEdit(group.id, item.id)
                              }
                              disabled={isUpdatingItem}
                            >
                              {isUpdatingItem ? "Saving..." : "Save Changes"}
                            </button>
                          </div>

                          {renderOperationError(
                            "updateItem",
                            group.id,
                            item.id,
                          )}
                        </div>
                      ) : (
                        <>
                          {/* Option Item Display */}
                          <div className={styles.optionItemInfo}>
                            <span className={styles.optionItemName}>
                              {item.name}
                            </span>

                            <span className={styles.optionItemPrice}>
                              Additional price: $
                              {(item.additionalPrice / 100).toFixed(2)}
                            </span>

                            {renderOperationError(
                              "deleteItem",
                              group.id,
                              item.id,
                            )}
                          </div>

                          <div className={styles.optionItemActions}>
                            <button
                              className={styles.secondaryButton}
                              type="button"
                              onClick={() => handleStartItemEdit(item)}
                              disabled={
                                isUpdatingItem ||
                                deletingItemId !== null ||
                                deletingId !== null
                              }
                            >
                              Edit
                            </button>

                            <button
                              className={styles.dangerButton}
                              type="button"
                              onClick={() =>
                                handleDeleteOptionItem(group.id, item.id)
                              }
                              disabled={
                                isUpdatingItem ||
                                deletingItemId !== null ||
                                deletingId !== null
                              }
                            >
                              {deletingItemId === item.id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                ) : (
                  <p className={styles.emptyMessage}>
                    No options yet. Add an option to get started.
                  </p>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default OptionManagement;
