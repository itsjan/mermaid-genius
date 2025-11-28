import { Snippet } from './types';

export const INITIAL_CODE = `graph TD
    A[Start] --> B{Is it working?}
    B -- Yes --> C[Great!]
    B -- No --> D[Debug]
    D --> B`;

export const AVAILABLE_FONTS = [
  { label: 'Inter (Default)', value: 'Inter, sans-serif' },
  { label: 'Fira Code (Mono)', value: '"Fira Code", monospace' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, sans-serif' },
  { label: 'Times New Roman', value: '"Times New Roman", serif' },
  { label: 'Verdana', value: 'Verdana, sans-serif' },
];

export const SNIPPETS: Snippet[] = [
  {
    label: 'Node',
    description: 'Add a simple node',
    code: '    N[New Node]'
  },
  {
    label: 'Decision',
    description: 'Add a diamond decision node',
    code: '    D{Decision?}'
  },
  {
    label: 'Link',
    description: 'Add a directed link',
    code: '    A --> B'
  },
  {
    label: 'Note',
    description: 'Add a note to the diagram',
    code: '    note right of Node: This is a note'
  },
  {
    label: 'Subgraph',
    description: 'Group nodes together',
    code: `    subgraph Group Title
        A
        B
    end`
  },
  {
    label: 'Sequence',
    description: 'Switch to Sequence Diagram',
    code: `sequenceDiagram
    Alice->>John: Hello John, how are you?
    John-->>Alice: Great!
    Alice-)John: See you later!`
  },
  {
    label: 'Class',
    description: 'Switch to Class Diagram',
    code: `classDiagram
    class Animal{
        +int age
        +String gender
        +isMammal()
        +mate()
    }
    class Duck{
        +String beakColor
        +swim()
        +quack()
    }
    Animal <|-- Duck`
  },
  {
    label: 'State',
    description: 'Switch to State Diagram',
    code: `stateDiagram-v2
    [*] --> Still
    Still --> [*]
    Still --> Moving
    Moving --> Still
    Moving --> Crash
    Crash --> [*]`
  }
];