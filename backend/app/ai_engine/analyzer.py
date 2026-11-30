
import ast
import re
from collections import Counter


class CodeAnalyzer:

    @staticmethod
    def analyze(source_code: str):

        results = {
            "language": "Python",
            "syntax": "Valid",
            "functions": [],
            "classes": [],
            "imports": [],
            "issues": [],
            "suggestions": [],
            "metrics": {},
            "score": 100
        }

        if not source_code.strip():
            return {
                "error": "Please provide Python code to analyze."
            }

        lines = source_code.splitlines()

        results["metrics"]["total_lines"] = len(lines)
        results["metrics"]["code_lines"] = sum(
            1 for line in lines if line.strip()
        )
        results["metrics"]["blank_lines"] = sum(
            1 for line in lines if not line.strip()
        )

        try:
            tree = ast.parse(source_code)
        except SyntaxError as error:
            results["syntax"] = "Invalid"
            results["issues"].append({
                "type": "Syntax Error",
                "line": error.lineno,
                "message": error.msg
            })
            results["score"] = 0
            return results

        function_names = []
        class_names = []
        imports = []

        for node in ast.walk(tree):

            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                function_names.append(node.name)

            elif isinstance(node, ast.ClassDef):
                class_names.append(node.name)

            elif isinstance(node, ast.Import):
                for alias in node.names:
                    imports.append(alias.name)

            elif isinstance(node, ast.ImportFrom):
                imports.append(node.module or "unknown")

            # Dangerous function calls
            elif isinstance(node, ast.Call):

                if isinstance(node.func, ast.Name):
                    if node.func.id in ["eval", "exec"]:
                        results["issues"].append({
                            "type": "Security Risk",
                            "line": node.lineno,
                            "message": f"Use of {node.func.id}() can execute untrusted code."
                        })

                # Detect subprocess shell=True
                if isinstance(node.func, ast.Attribute):
                    if node.func.attr in ["system", "popen"]:
                        results["issues"].append({
                            "type": "Security Risk",
                            "line": node.lineno,
                            "message": "Review system command execution for security risks."
                        })

                if isinstance(node.func, ast.Attribute):
                    if node.func.attr == "Popen":
                        for keyword in node.keywords:
                            if keyword.arg == "shell":
                                if isinstance(keyword.value, ast.Constant) and keyword.value.value is True:
                                    results["issues"].append({
                                        "type": "Security Risk",
                                        "line": node.lineno,
                                        "message": "subprocess.Popen uses shell=True."
                                    })

            # Bare except
            elif isinstance(node, ast.ExceptHandler):
                if node.type is None:
                    results["issues"].append({
                        "type": "Code Quality",
                        "line": node.lineno,
                        "message": "Avoid bare except clauses. Catch specific exceptions."
                    })

        # Simple hardcoded credential pattern checks
        credential_pattern = re.compile(
            r"""(?i)\b(password|secret|api_key|token)\b\s*=\s*['"][^'"]{4,}['"]"""
        )

        for number, line in enumerate(lines, start=1):
            if credential_pattern.search(line):
                results["issues"].append({
                    "type": "Security Risk",
                    "line": number,
                    "message": "Possible hardcoded credential detected."
                })

        results["functions"] = function_names
        results["classes"] = class_names
        results["imports"] = sorted(set(imports))

        results["metrics"]["total_functions"] = len(function_names)
        results["metrics"]["total_classes"] = len(class_names)
        results["metrics"]["total_imports"] = len(set(imports))

        results["metrics"]["decision_points"] = sum(
            1 for node in ast.walk(tree)
            if isinstance(node, (
                ast.If,
                ast.For,
                ast.While,
                ast.IfExp,
                ast.ExceptHandler
            ))
        )

        if results["metrics"]["total_lines"] > 300:
            results["suggestions"].append(
                "Consider splitting this large file into smaller modules."
            )

        if not function_names:
            results["suggestions"].append(
                "Consider organizing reusable logic into functions."
            )

        if results["metrics"]["decision_points"] > 15:
            results["suggestions"].append(
                "High decision complexity detected. Consider simplifying the logic."
            )

        if not imports:
            results["suggestions"].append(
                "No imports detected. This is not necessarily a problem."
            )

        if not results["issues"]:
            results["suggestions"].append(
                "No issues detected by the current static analysis checks."
            )

        security_issues = sum(
            1 for issue in results["issues"]
            if issue["type"] == "Security Risk"
        )

        quality_issues = len(results["issues"]) - security_issues

        results["score"] = max(
            0,
            100 - (security_issues * 20) - (quality_issues * 10)
        )

        results["summary"] = {
            "total_issues": len(results["issues"]),
            "security_issues": security_issues,
            "quality_issues": quality_issues,
            "analysis_status": "Completed"
        }

        return results
