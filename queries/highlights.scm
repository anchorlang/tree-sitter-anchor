; Keywords
[
  "func"
  "struct"
  "enum"
  "interface"
  "var"
  "const"
  "if"
  "elseif"
  "else"
  "while"
  "for"
  "in"
  "until"
  "step"
  "match"
  "case"
  "with"
  "return"
  "end"
  "from"
  "import"
  "export"
  "extern"
  "as"
  "sizeof"
] @keyword

(break_statement) @keyword
(continue_statement) @keyword

; Operators
[
  "and"
  "or"
  "not"
] @keyword.operator

; Literals
(integer_literal) @number
(float_literal) @number.float
(string_literal) @string
(escape_sequence) @string.escape
(boolean_literal) @boolean
(null_literal) @constant.builtin
(self) @variable.builtin

; Comments
(comment) @comment

; Types
(type_identifier) @type
(type_parameter) @type

; Function definitions
(function_definition
  name: (identifier) @function)
(method_definition
  name: (identifier) @function.method)
(extern_function_declaration
  name: (identifier) @function)
(interface_method
  name: (identifier) @function.method)

; Function calls
(call_expression
  function: (identifier) @function.call)
(call_expression
  function: (field_expression
    field: (identifier) @function.method.call))
(generic_call_expression
  function: (identifier) @function.call)
(generic_call_expression
  function: (field_expression
    field: (identifier) @function.method.call))

; Struct/enum/interface definitions
(struct_definition
  name: (identifier) @type.definition)
(enum_definition
  name: (identifier) @type.definition)
(interface_definition
  name: (identifier) @type.definition)

; Enum variants
(enum_variant) @constant

; Field declarations and access
(field_declaration
  name: (identifier) @property)
(field_expression
  field: (identifier) @property)

; Named arguments
(named_argument
  name: (identifier) @property)

; Parameters
(parameter
  name: (identifier) @variable.parameter)

; Variable/constant declarations
(variable_declaration
  name: (identifier) @variable)
(const_declaration
  name: (identifier) @constant)

; Punctuation
["(" ")" "[" "]"] @punctuation.bracket
["." "," ":"] @punctuation.delimiter

; Operators
[
  "="
  "+="
  "-="
  "*="
  "/="
  "+"
  "-"
  "*"
  "/"
  "%"
  "^"
  "|"
  "&"
  "=="
  "!="
  "<"
  ">"
  "<="
  ">="
  "~"
] @operator

; Import path
(module_path) @module

; For loop variable
(for_statement
  variable: (identifier) @variable)
