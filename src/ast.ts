// Rewrite v2.0 of AST node types.
// Requirements, all nodes must be editable at any point.

// One type for AST Nodes - Includes Parent Nodes. All nodes must have the parent field except for DocumentNode.
export type ASTNode = DocumentNode
    | TagNode
    | CloseTagNode
    | TextNode
    | CommentNode
    | CDataNode
    | ProcessingInstructionNode
    | DoctypeNode
    | SpacingNode;

export interface BaseASTNode {
    parent: ParentNode | null;
}

// ParentNode interface
export interface ParentNode extends BaseASTNode {
    parent: ParentNode | null;
    children: ASTNode[];

    /**
     * Ensure every child node has the parent set to this instance
     */
    attachChildren(): void;
}

export abstract class BaseParentNode implements ParentNode {
    parent: ParentNode | null = null;
    children: ASTNode[] = [];

    attachChildren() {
        for (const child of this.children) {
            child.parent = this;
        }
    }
}

export function isParentNode(node: BaseASTNode): node is ParentNode {
    return 'children' in node && Array.isArray(node.children);
}

// A DocumentNode - A Parent Node. Must be the root of the tree.
export class DocumentNode extends BaseParentNode {
    kind = 'Document' as const;

    constructor(
        children: ASTNode[] = []
    ) {
        super();

        this.parent = null;
        this.children = children;
        this.attachChildren();
    }
}

// Tag Node - A Parent Node. Contains a Close Tag Node as its last child unless selfClose = true
export class TagNode extends BaseParentNode {
    kind = 'Tag' as const;
    name: string;
    selfClosing: boolean;
    attributes: Record<string, string>;
    // Effective xml:space mode, including inheritance from the enclosing tag.
    preserveSpace = false;

    constructor(
        name: string,
        selfClosing: boolean,
        attributes: Record<string, string>,
        children: ASTNode[] = [],
        parent: ParentNode | null = null
    ) {
        super();

        this.name = name;
        this.selfClosing = selfClosing;
        this.attributes = attributes;
        this.parent = parent;
        this.children = children;
    }
}

// Close Tag Node - Only inserted on non-self closing tags. Always the last child.
export class CloseTagNode implements BaseASTNode {
    kind = 'CloseTag' as const;
    name: string;
    parent: ParentNode | null;

    constructor(
        name: string,
        parent: ParentNode | null = null
    ) {
        this.name = name;
        this.parent = parent;
    }
}

// Text Node - Contains a single field of type string which is editable after initialization.
export class TextNode implements BaseASTNode {
    kind = 'Text' as const;
    text: string;
    parent: ParentNode | null;

    constructor(
        text: string,
        parent: ParentNode | null = null
    ) {
        this.text = text;
        this.parent = parent;
    }
}

// Comment Node - Contains the comment body (without <!-- -->) exactly as written in the source.
export class CommentNode implements BaseASTNode {
    kind = 'Comment' as const;
    text: string;
    parent: ParentNode | null;

    constructor(
        text: string,
        parent: ParentNode | null = null
    ) {
        this.text = text;
        this.parent = parent;
    }
}

// CDATA Node - Contains the CDATA section body (without <![CDATA[ ]]>) exactly as written in the source.
// Kept separate from TextNode so its whitespace is never collapsed and text is never merged into it.
export class CDataNode implements BaseASTNode {
    kind = 'CData' as const;
    text: string;
    parent: ParentNode | null;

    constructor(
        text: string,
        parent: ParentNode | null = null
    ) {
        this.text = text;
        this.parent = parent;
    }
}

// Processing Instruction Node - Contains a whole processing instruction or the XML declaration (with <? ?>),
// exactly as it will be written. Kept separate from TextNode so following text is never merged into it.
export class ProcessingInstructionNode implements BaseASTNode {
    kind = 'ProcessingInstruction' as const;
    text: string;
    parent: ParentNode | null;

    constructor(
        text: string,
        parent: ParentNode | null = null
    ) {
        this.text = text;
        this.parent = parent;
    }
}

// Doctype Node - Contains the whole doctype declaration (with <!DOCTYPE >), including any internal subset,
// exactly as it will be written.
export class DoctypeNode implements BaseASTNode {
    kind = 'Doctype' as const;
    text: string;
    parent: ParentNode | null;

    constructor(
        text: string,
        parent: ParentNode | null = null
    ) {
        this.text = text;
        this.parent = parent;
    }
}

// Spacing Node - A placeholder for where spaces can be inserted.
// add a property propogatedLeft and propogatedRight to keep track
// of which nodes have been propogated left and right
export class SpacingNode implements BaseASTNode {
    static uniqueIDCount = 1;
    kind = 'Spacing' as const;
    parent: ParentNode | null;
    id: number;

    propogateRight: boolean;
    propogateLeft: boolean;

    constructor(
        parent: ParentNode | null,
        propogateRight: boolean,
        propogateLeft: boolean
    ) {
        this.parent = parent;
        this.propogateRight = propogateRight;
        this.propogateLeft = propogateLeft;
        this.id = SpacingNode.uniqueIDCount++;
    }
}