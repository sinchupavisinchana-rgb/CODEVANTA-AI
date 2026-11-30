
import ast
import textwrap


class DeveloperTools:

    @staticmethod
    def parse_code(code):
        if not code.strip():
            raise ValueError("Please provide Python code.")

        try:
            return ast.parse(code)
        except SyntaxError as error:
            raise ValueError(
                f"Syntax error on line {error.lineno}: {error.msg}"
            )

    @staticmethod
    def debug(code):
        issues = []

        try:
            tree = DeveloperTools.parse_code(code)
        except ValueError as error:
            return {
                "status": "error",
                "issues": [{"type": "Syntax Error", "message": str(error)}],
                "recommendations": ["Correct the syntax error and analyze again."]
            }

        for node in ast.walk(tree):

            if isinstance(node, ast.Call):
                if isinstance(node.func, ast.Name):
                    if node.func.id in ("eval", "exec"):
                        issues.append({
                            "type": "Security",
                            "line": node.lineno,
                            "message": f"Potentially unsafe use of {node.func.id}()."
                        })

            if isinstance(node, ast.ExceptHandler) and node.type is None:
                issues.append({
                    "type": "Error Handling",
                    "line": node.lineno,
                    "message": "Bare except clause can hide unexpected errors."
                })

            if isinstance(node, ast.Compare):
                for operator in node.ops:
                    if isinstance(operator, (ast.Eq, ast.NotEq)):
                        pass

        if not issues:
            issues.append({
                "type": "Information",
                "line": None,
                "message": "No issues found by the current debugging checks."
            })

        return {
            "status": "completed",
            "total_issues": len(issues),
            "issues": issues,
            "recommendations": [
                "Use specific exception handling.",
                "Validate external input.",
                "Test edge cases and boundary conditions."
            ]
        }

    @staticmethod
    def review(code):
        tree = DeveloperTools.parse_code(code)
        issues = []
        suggestions = []

        lines = code.splitlines()

        for number, line in enumerate(lines, 1):
            if len(line) > 88:
                issues.append({
                    "line": number,
                    "type": "Style",
                    "message": "Line exceeds the recommended 88 characters."
                })

            if line.rstrip() != line:
                issues.append({
                    "line": number,
                    "type": "Formatting",
                    "message": "Trailing whitespace detected."
                })

        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                if not ast.get_docstring(node):
                    suggestions.append(
                        f"Consider adding a docstring to function '{node.name}'."
                    )

                if len(node.body) > 20:
                    suggestions.append(
                        f"Function '{node.name}' has many statements. Consider splitting it."
                    )

            if isinstance(node, ast.ClassDef):
                if not ast.get_docstring(node):
                    suggestions.append(
                        f"Consider adding a docstring to class '{node.name}'."
                    )

        if not issues and not suggestions:
            suggestions.append(
                "No obvious style issues detected by the current review rules."
            )

        return {
            "status": "completed",
            "quality_checks": len(issues),
            "issues": issues,
            "suggestions": suggestions,
            "review_scope": "Static style and structure checks"
        }

    @staticmethod
    def explain(code):
        tree = DeveloperTools.parse_code(code)

        explanation = []
        functions = []
        classes = []
        imports = []

        for node in tree.body:

            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                arguments = [
                    arg.arg for arg in node.args.args
                ]

                functions.append({
                    "name": node.name,
                    "arguments": arguments,
                    "line": node.lineno
                })

                explanation.append(
                    f"Defines function '{node.name}' with "
                    f"{len(arguments)} parameter(s)."
                )

            elif isinstance(node, ast.ClassDef):
                classes.append(node.name)
                explanation.append(
                    f"Defines class '{node.name}'."
                )

            elif isinstance(node, (ast.Import, ast.ImportFrom)):
                explanation.append(
                    "Imports external or standard-library modules."
                )

                if isinstance(node, ast.Import):
                    imports.extend(alias.name for alias in node.names)
                else:
                    imports.append(node.module or "unknown")

            elif isinstance(node, ast.Assign):
                explanation.append(
                    "Creates or updates variable assignments."
                )

            elif isinstance(node, ast.Expr) and isinstance(node.value, ast.Call):
                explanation.append(
                    "Executes a function or method call."
                )

            elif isinstance(node, ast.If):
                explanation.append(
                    "Uses a conditional decision."
                )

            elif isinstance(node, (ast.For, ast.While)):
                explanation.append(
                    "Uses a loop to repeat operations."
                )

            elif isinstance(node, (ast.Return, ast.Expr)):
                explanation.append(
                    "Performs an operation or returns a result."
                )

        return {
            "status": "completed",
            "language": "Python",
            "summary": (
                "The program contains "
                f"{len(functions)} function(s), "
                f"{len(classes)} class(es), and "
                f"{len(imports)} import(s)."
            ),
            "functions": functions,
            "classes": classes,
            "imports": sorted(set(imports)),
            "step_by_step": explanation
        }

    @staticmethod
    def generate_tests(code):
        tree = DeveloperTools.parse_code(code)

        functions = [
            node for node in ast.walk(tree)
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
            and not node.name.startswith("_")
        ]

        if not functions:
            return {
                "status": "completed",
                "message": "No public functions were found.",
                "test_code": "# Add testable functions to your Python code first."
            }

        output = [
            "import unittest",
            "",
            "# Import your functions from your source module.",
            "# Example: from main import function_name",
            "",
            "class TestGeneratedCode(unittest.TestCase):"
        ]

        for function in functions:
            test_name = f"test_{function.name}"

            output.extend([
                "",
                f"    def {test_name}(self):",
                f'        """Add test cases for {function.name}."""',
                "        # Arrange: prepare input values",
                "        # Act: call the function",
                "        # Assert: verify the expected result",
                f'        self.skipTest("Complete the test for {function.name}")'
            ])

        output.extend([
            "",
            "",
            'if __name__ == "__main__":',
            "    unittest.main()"
        ])

        return {
            "status": "completed",
            "functions_found": len(functions),
            "framework": "unittest",
            "test_code": "\n".join(output),
            "note": "Generated test templates require expected inputs and assertions before execution."
        }
