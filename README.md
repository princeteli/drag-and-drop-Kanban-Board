# Drag-and-Drop Kanban Board

A responsive, interactive Kanban board built with **React**, **TypeScript**, **Tailwind CSS v4**, and **@dnd-kit** that lets you organize columns and tasks with smooth drag-and-drop and automatic `localStorage` persistence.

## Features

- **Column Management:** Create, inline-edit titles, reorder via drag-and-drop, and delete columns.
- **Task Management:** Create, inline-edit content (`Shift + Enter` or blur to save), and delete task cards.
- **Cross-Column Drag & Drop:** Reorder tasks within a column or move them across columns (including empty columns) with `DragOverlay` previews.
- **Touch & Pointer Support:** Works smoothly on desktop, tablet, and mobile devices using `PointerSensor` and `TouchSensor`.
- **Responsive Layout:** Stacks columns vertically on mobile screens and displays a horizontal scrollable board on tablet/desktop.
- **Dark & Light Mode:** Toggle between dark and light themes from the navbar, persisted in `localStorage`.
- **Local Persistence:** Automatically saves columns, tasks, and theme preference in `localStorage` (`kanban_columns`, `kanban_tasks`, `kanban_theme`).

## Tech Stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [@dnd-kit/core](https://dndkit.com/) & `@dnd-kit/sortable`

## Project Structure

```text
src/
├── components/
│   ├── KanbanBoard.tsx      # Board state, localStorage sync, theme toggle, DnD context
│   ├── ColumnContainer.tsx  # Sortable column UI, inline title edit, task list
│   └── TaskCard.tsx         # Sortable task card UI, inline textarea edit, delete action
├── icons/
│   ├── PlusIcon.tsx
│   └── TrashIcon.tsx
├── App.tsx
├── index.css                # Tailwind v4 setup, dark variant, custom scrollbars
├── main.tsx
└── types.ts                 # Id, Column, and Task TypeScript types
```

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

4. **Run ESLint:**
   ```bash
   npm run lint
   ```
