export type Language = {
  id: number;
  name: string;
  value: string;
  template: string;
};

export const LANGUAGES: Language[] = [
  {
    id: 63,
    name: 'JavaScript',
    value: 'javascript',
    template: `// your javascript code here\n\nconsole.log('Hello from CodeForge!');`,
  },
  {
    id: 71,
    name: 'Python',
    value: 'python',
    template: `# your python code here\n\nprint('Hello from CodeForge!')`,
  },
  {
    id: 74,
    name: 'TypeScript',
    value: 'typescript',
    template: `// your typescript code here\n\nconsole.log('Hello from CodeForge!');`,
  },
  {
    id: 54,
    name: 'C++',
    value: 'cpp',
    template: `// your C++ code here\n\n#include <iostream>\n\nint main() {\n    std::cout << "Hello from CodeForge!";\n    return 0;\n}`,
  },
  {
    id: 62,
    name: 'Java',
    value: 'java',
    template: `// your Java code here\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from CodeForge!");\n    }\n}`,
  },
  {
    id: 51,
    name: 'C#',
    value: 'csharp',
    template: `// your C# code here\n\nusing System;\n\npublic class Program {\n    public static void Main() {\n        Console.WriteLine("Hello from CodeForge!");\n    }\n}`,
  },
  {
    id: 60,
    name: 'Go',
    value: 'go',
    template: `// your Go code here\n\npackage main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello from CodeForge!")\n}`,
  },
  {
    id: 73,
    name: 'Rust',
    value: 'rust',
    template: `// your Rust code here\n\nfn main() {\n    println!("Hello from CodeForge!");\n}`,
  },
];
