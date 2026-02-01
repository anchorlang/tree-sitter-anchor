/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

/**
 * Tree-sitter grammar for the Anchor programming language.
 * https://github.com/anchorlang/anchor
 *
 * Anchor is a statically-typed language that transpiles to C99.
 */

const PREC = {
  ASSIGNMENT: 1,
  OR: 2,
  AND: 3,
  COMPARE: 4,
  BITWISE_OR: 5,
  BITWISE_XOR: 6,
  BITWISE_AND: 7,
  ADD: 8,
  MULTIPLY: 9,
  UNARY: 10,
  CAST: 11,
  POSTFIX: 12,
  SIZEOF: 13,
};

module.exports = grammar({
  name: "anchor",

  extras: ($) => [/[ \t\r]/],

  word: ($) => $.identifier,

  conflicts: ($) => [[$._call_argument, $.parenthesized_expression]],

  supertypes: ($) => [$._expression, $._statement, $._definition, $._type],

  rules: {
    source_file: ($) =>
      seq(
        repeat($._terminator),
        repeat(seq($._definition, repeat($._terminator))),
      ),

    _terminator: ($) => seq(optional($.comment), /\n/),

    // ========================================================================
    // Top-level definitions
    // ========================================================================

    _definition: ($) =>
      choice(
        $.import_statement,
        $.function_definition,
        $.extern_function_declaration,
        $.struct_definition,
        $.enum_definition,
        $.interface_definition,
        $.variable_declaration,
        $.const_declaration,
      ),

    // ========================================================================
    // Comments
    // ========================================================================

    comment: ($) => token(seq("#", /[^\n]*/)),

    // ========================================================================
    // Imports
    // ========================================================================

    import_statement: ($) =>
      seq(
        "from",
        field("path", $.module_path),
        "import",
        field("imports", commaSep1($.identifier)),
      ),

    module_path: ($) => sep1($.identifier, "."),

    // ========================================================================
    // Functions
    // ========================================================================

    function_definition: ($) =>
      seq(
        optional("export"),
        "func",
        field("name", $.identifier),
        optional(field("type_parameters", $.type_parameter_list)),
        field("parameters", $.parameter_list),
        optional(seq(":", field("return_type", $._type))),
        repeat($._terminator),
        field("body", repeat(seq($._statement, repeat($._terminator)))),
        "end",
      ),

    extern_function_declaration: ($) =>
      seq(
        "extern",
        "func",
        field("name", $.identifier),
        field("parameters", $.parameter_list),
        optional(seq(":", field("return_type", $._type))),
      ),

    parameter_list: ($) => seq("(", optional(commaSep1($.parameter)), ")"),

    parameter: ($) =>
      seq(field("name", $.identifier), ":", field("type", $._type)),

    type_parameter_list: ($) => seq("[", commaSep1($.type_parameter), "]"),

    type_parameter: ($) => $.identifier,

    // ========================================================================
    // Structs
    // ========================================================================

    struct_definition: ($) =>
      seq(
        optional("export"),
        "struct",
        field("name", $.identifier),
        optional(field("type_parameters", $.type_parameter_list)),
        repeat($._terminator),
        repeat(
          seq(
            choice($.field_declaration, $.method_definition),
            repeat($._terminator),
          ),
        ),
        "end",
      ),

    field_declaration: ($) =>
      seq(field("name", $.identifier), ":", field("type", $._type)),

    method_definition: ($) =>
      seq(
        "func",
        field("name", $.identifier),
        optional(field("type_parameters", $.type_parameter_list)),
        field("parameters", $.parameter_list),
        optional(seq(":", field("return_type", $._type))),
        repeat($._terminator),
        field("body", repeat(seq($._statement, repeat($._terminator)))),
        "end",
      ),

    // ========================================================================
    // Enums
    // ========================================================================

    enum_definition: ($) =>
      seq(
        optional("export"),
        "enum",
        field("name", $.identifier),
        repeat($._terminator),
        repeat(seq($.enum_variant, repeat($._terminator))),
        "end",
      ),

    enum_variant: ($) => $.identifier,

    // ========================================================================
    // Interfaces
    // ========================================================================

    interface_definition: ($) =>
      seq(
        optional("export"),
        "interface",
        field("name", $.identifier),
        repeat($._terminator),
        repeat(seq($.interface_method, repeat($._terminator))),
        "end",
      ),

    interface_method: ($) =>
      seq(
        "func",
        field("name", $.identifier),
        field("parameters", $.parameter_list),
        optional(seq(":", field("return_type", $._type))),
      ),

    // ========================================================================
    // Types
    // ========================================================================

    _type: ($) =>
      choice(
        $.reference_type,
        $.pointer_type,
        $.array_type,
        $.slice_type,
        $.generic_type,
        $.type_identifier,
      ),

    type_identifier: ($) => prec(-1, $.identifier),

    reference_type: ($) => prec(2, seq("&", $._type)),

    pointer_type: ($) => prec(2, seq("*", $._type)),

    array_type: ($) =>
      prec(
        3,
        seq(
          field("element", $.type_identifier),
          "[",
          field("size", $.integer_literal),
          "]",
        ),
      ),

    slice_type: ($) =>
      prec(3, seq(field("element", $.type_identifier), "[", "]")),

    generic_type: ($) =>
      prec(
        3,
        seq(field("name", $.type_identifier), "[", commaSep1($._type), "]"),
      ),

    // ========================================================================
    // Statements
    // ========================================================================

    _statement: ($) =>
      choice(
        $.variable_declaration,
        $.const_declaration,
        $.if_statement,
        $.while_statement,
        $.for_statement,
        $.match_statement,
        $.with_statement,
        $.return_statement,
        $.break_statement,
        $.continue_statement,
        $.assignment_statement,
        $.expression_statement,
      ),

    // ========================================================================
    // Variable / Const declarations
    // ========================================================================

    variable_declaration: ($) =>
      seq(
        optional("export"),
        "var",
        field("name", $.identifier),
        optional(seq(":", field("type", $._type))),
        optional(seq("=", field("value", $._expression))),
      ),

    const_declaration: ($) =>
      seq(
        optional("export"),
        "const",
        field("name", $.identifier),
        optional(seq(":", field("type", $._type))),
        "=",
        field("value", $._expression),
      ),

    // ========================================================================
    // Control flow
    // ========================================================================

    if_statement: ($) =>
      seq(
        "if",
        field("condition", $._expression),
        repeat($._terminator),
        field("body", repeat(seq($._statement, repeat($._terminator)))),
        repeat($.elseif_clause),
        optional($.else_clause),
        "end",
      ),

    elseif_clause: ($) =>
      seq(
        "elseif",
        field("condition", $._expression),
        repeat($._terminator),
        field("body", repeat(seq($._statement, repeat($._terminator)))),
      ),

    else_clause: ($) =>
      seq(
        "else",
        repeat($._terminator),
        field("body", repeat(seq($._statement, repeat($._terminator)))),
      ),

    while_statement: ($) =>
      seq(
        "while",
        field("condition", $._expression),
        repeat($._terminator),
        field("body", repeat(seq($._statement, repeat($._terminator)))),
        "end",
      ),

    for_statement: ($) =>
      seq(
        "for",
        field("variable", $.identifier),
        "in",
        field("start", $._expression),
        "until",
        field("end", $._expression),
        optional(seq("step", field("step", $._expression))),
        repeat($._terminator),
        field("body", repeat(seq($._statement, repeat($._terminator)))),
        "end",
      ),

    match_statement: ($) =>
      seq(
        "match",
        field("value", $._expression),
        repeat($._terminator),
        repeat($.match_case),
        optional($.match_else),
        "end",
      ),

    match_case: ($) =>
      seq(
        "case",
        field("patterns", commaSep1($._expression)),
        repeat($._terminator),
        field("body", repeat(seq($._statement, repeat($._terminator)))),
      ),

    match_else: ($) =>
      seq(
        "else",
        repeat($._terminator),
        field("body", repeat(seq($._statement, repeat($._terminator)))),
      ),

    with_statement: ($) =>
      choice(
        seq(
          "with",
          "var",
          field("name", $.identifier),
          "=",
          field("value", $._expression),
          repeat($._terminator),
          field("body", repeat(seq($._statement, repeat($._terminator)))),
          "end",
        ),
        seq(
          "with",
          field("name", $.identifier),
          repeat($._terminator),
          field("body", repeat(seq($._statement, repeat($._terminator)))),
          "end",
        ),
      ),

    return_statement: ($) =>
      prec.right(seq("return", optional(field("value", $._expression)))),

    break_statement: ($) => "break",

    continue_statement: ($) => "continue",

    // ========================================================================
    // Assignment
    // ========================================================================

    assignment_statement: ($) =>
      prec.right(
        PREC.ASSIGNMENT,
        seq(
          field("left", $._expression),
          field("operator", choice("=", "+=", "-=", "*=", "/=")),
          field("right", $._expression),
        ),
      ),

    // ========================================================================
    // Expression statement
    // ========================================================================

    expression_statement: ($) => $._expression,

    // ========================================================================
    // Expressions
    // ========================================================================

    _expression: ($) =>
      choice(
        $.identifier,
        $.integer_literal,
        $.float_literal,
        $.string_literal,
        $.boolean_literal,
        $.null_literal,
        $.self,
        $.unary_expression,
        $.binary_expression,
        $.call_expression,
        $.generic_call_expression,
        $.index_expression,
        $.field_expression,
        $.array_literal,
        $.reference_expression,
        $.dereference_expression,
        $.cast_expression,
        $.sizeof_expression,
        $.parenthesized_expression,
      ),

    parenthesized_expression: ($) =>
      seq("(", field("expression", $._expression), ")"),

    unary_expression: ($) =>
      prec(
        PREC.UNARY,
        seq(
          field("operator", choice("-", "not", "~")),
          field("operand", $._expression),
        ),
      ),

    binary_expression: ($) =>
      choice(
        prec.left(PREC.OR, seq($._expression, "or", $._expression)),
        prec.left(PREC.AND, seq($._expression, "and", $._expression)),
        prec.left(
          PREC.COMPARE,
          seq(
            $._expression,
            field("operator", choice("==", "!=", "<", ">", "<=", ">=")),
            $._expression,
          ),
        ),
        prec.left(PREC.BITWISE_OR, seq($._expression, "|", $._expression)),
        prec.left(PREC.BITWISE_XOR, seq($._expression, "^", $._expression)),
        prec.left(PREC.BITWISE_AND, seq($._expression, "&", $._expression)),
        prec.left(
          PREC.ADD,
          seq(
            $._expression,
            field("operator", choice("+", "-")),
            $._expression,
          ),
        ),
        prec.left(
          PREC.MULTIPLY,
          seq(
            $._expression,
            field("operator", choice("*", "/", "%")),
            $._expression,
          ),
        ),
      ),

    // Function call: expr(args...)
    call_expression: ($) =>
      prec.left(
        PREC.POSTFIX,
        seq(
          field("function", $._expression),
          "(",
          optional(field("arguments", commaSep1($._call_argument))),
          ")",
        ),
      ),

    _call_argument: ($) => choice($.named_argument, $._expression),

    named_argument: ($) =>
      prec(
        PREC.POSTFIX + 1,
        seq(field("name", $.identifier), "=", field("value", $._expression)),
      ),

    // Generic call: expr[types...](args...)
    // Uses _expression as function so it shares the same LR state as
    // index_expression — the parser uses GLR to resolve the ambiguity.
    generic_call_expression: ($) =>
      prec.left(
        PREC.POSTFIX,
        seq(
          field("function", $._expression),
          "[",
          field("type_arguments", commaSep1($._type)),
          "]",
          "(",
          optional(field("arguments", commaSep1($._call_argument))),
          ")",
        ),
      ),

    index_expression: ($) =>
      prec.left(
        PREC.POSTFIX,
        seq(
          field("object", $._expression),
          "[",
          field("index", $._expression),
          "]",
        ),
      ),

    field_expression: ($) =>
      prec.left(
        PREC.POSTFIX,
        seq(field("object", $._expression), ".", field("field", $.identifier)),
      ),

    array_literal: ($) => seq("[", commaSep1($._expression), "]"),

    reference_expression: ($) =>
      prec(PREC.UNARY, seq("&", field("value", $._expression))),

    dereference_expression: ($) =>
      prec(PREC.UNARY, seq("*", field("value", $._expression))),

    cast_expression: ($) =>
      prec.left(
        PREC.CAST,
        seq(field("value", $._expression), "as", field("type", $._type)),
      ),

    sizeof_expression: ($) =>
      prec(PREC.SIZEOF, seq("sizeof", "(", field("type", $._type), ")")),

    // ========================================================================
    // Literals and identifiers
    // ========================================================================

    identifier: ($) => /[a-zA-Z_][a-zA-Z0-9_]*/,

    integer_literal: ($) => /\d+/,

    float_literal: ($) =>
      token(
        choice(seq(/\d+/, ".", /\d+/, optional(/[fF]/)), seq(/\d+/, /[fF]/)),
      ),

    string_literal: ($) =>
      seq('"', repeat(choice($.escape_sequence, /[^"\\]+/)), '"'),

    escape_sequence: ($) =>
      token.immediate(seq("\\", choice(/[\\'"abfnrtv0]/, /x[0-9a-fA-F]{2}/))),

    boolean_literal: ($) => choice("true", "false"),

    null_literal: ($) => "null",

    self: ($) => "self",
  },
});

/**
 * Comma-separated list with at least one element.
 */
function commaSep1(rule) {
  return seq(rule, repeat(seq(",", rule)));
}

/**
 * Dot-separated list with at least one element.
 */
function sep1(rule, separator) {
  return seq(rule, repeat(seq(separator, rule)));
}
