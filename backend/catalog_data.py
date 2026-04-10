from __future__ import annotations

from typing import Dict, List
from uuid import uuid5, NAMESPACE_URL


SECTIONS: List[Dict[str, object]] = [
    {
        "key": "docentes",
        "label": "Para Docentes",
        "profile": "Docentes",
        "description": "Material pedagógico, socioemocional y de intervención para fortalecer la práctica docente en el aula.",
        "resources": [
            "Guía docente por grado",
            "Planeación de clases estructurada (7 pasos)",
            "Módulos pedagógicos por sesión",
            "Indicadores de logro",
            "Instrumentos de observación en aula",
            "Protocolos de manejo de crisis",
            "Estrategias de regulación emocional grupal",
            "Actividades Montessori (pienso – juego – aprendo)",
            "Rúbricas de seguimiento",
            "Capacitación docente (Nivel 1, 2, 3)",
            "Manual de aplicación del Método Zitro",
            "Banco de actividades didácticas",
            "Infografías pedagógicas",
            "Guías de intervención en aula",
            "Formatos de registro pedagógico",
        ],
    },
    {
        "key": "directivos",
        "label": "Para Directivos",
        "profile": "Directivos",
        "description": "Herramientas institucionales para implementación, seguimiento y gestión socioemocional.",
        "resources": [
            "Sistema de implementación institucional",
            "Plan de integración al PEI",
            "Ruta de atención escolar",
            "Protocolos institucionales",
            "Manual de convivencia actualizado",
            "Sistema VINH institucional",
            "VINHTRIAGE (clasificación de casos)",
            "Panel de control institucional",
            "Reportes de seguimiento",
            "Formatos legales de atención",
            "Estructura de roles institucionales",
            "Indicadores de gestión socioemocional",
            "Sistema de documentación de casos",
            "Plan estratégico socioemocional",
            "Auditoría interna de cumplimiento normativo",
        ],
    },
    {
        "key": "estudiantes",
        "label": "Para Estudiantes",
        "profile": "Estudiantes",
        "description": "Recursos formativos y experienciales para el desarrollo emocional, académico y convivencial.",
        "resources": [
            "Libro del estudiante (Diario de Elián)",
            "Currículo completo (7 pasos Zitro)",
            "Actividades por sesión",
            "Ejercicios de autorreflexión",
            "Dinámicas emocionales",
            "Juegos pedagógicos",
            "Infografías educativas",
            "Cartillas de trabajo",
            "Evaluaciones VH20",
            "Material gráfico interactivo",
            "Historias narrativas (Elián)",
            "Actividades de regulación emocional",
            "Guías de autoconocimiento",
            "Ejercicios de toma de decisiones",
            "Recursos audiovisuales",
        ],
    },
    {
        "key": "padres",
        "label": "Para Padres de Familia",
        "profile": "Padres",
        "description": "Material práctico para acompañamiento familiar, prevención y fortalecimiento del vínculo en casa.",
        "resources": [
            "Escuela para padres",
            "Guías de crianza emocional",
            "Manual de acompañamiento en casa",
            "Talleres formativos",
            "Protocolos de actuación en el hogar",
            "Estrategias de comunicación familiar",
            "Reportes de seguimiento del estudiante",
            "Alertas emocionales",
            "Guías de intervención familiar",
            "Recursos prácticos para el hogar",
            "Infografías para padres",
            "Material de orientación conductual",
        ],
    },
    {
        "key": "home-school",
        "label": "Home School",
        "profile": "Home School",
        "description": "Recursos adaptables para educación en casa con acompañamiento paso a paso.",
        "resources": [
            "Currículo completo Zitro adaptable",
            "Guía paso a paso para padres educadores",
            "Planeación semanal",
            "Actividades estructuradas",
            "Evaluaciones formativas",
            "Recursos didácticos en casa",
            "Guías de seguimiento",
            "Material imprimible",
            "Estrategias de enseñanza personalizada",
            "Herramientas de medición emocional",
        ],
    },
    {
        "key": "cristiano",
        "label": "Énfasis Cristiano",
        "profile": "Instituciones Cristianas",
        "description": "Currículo y materiales con cosmovisión bíblica integrados al desarrollo emocional y de carácter.",
        "resources": [
            "Currículo con cosmovisión bíblica",
            "Versículos integrados por tema",
            "Guías de formación espiritual",
            "Devocionales educativos",
            "Actividades con enfoque bíblico",
            "Manual de identidad espiritual",
            "Recursos para discipulado infantil y juvenil",
            "Formación de carácter cristiano",
            "Integración fe + emoción + conducta",
            "Material para iglesia/colegio cristiano",
        ],
    },
    {
        "key": "secular",
        "label": "Colegios Seculares",
        "profile": "Colegios Seculares",
        "description": "Herramientas de educación socioemocional y convivencia para contextos laicos.",
        "resources": [
            "Currículo socioemocional sin contenido religioso",
            "Guías de educación emocional",
            "Material neuropsicológico aplicado",
            "Estrategias de autorregulación",
            "Actividades de toma de decisiones",
            "Programas de convivencia escolar",
            "Herramientas de intervención conductual",
            "Evaluaciones emocionales pedagógicas",
            "Recursos didácticos laicos",
            "Protocolos de actuación escolar",
        ],
    },
    {
        "key": "transversal",
        "label": "Sistema Transversal",
        "profile": "Implementación Institucional",
        "description": "Componentes de análisis, seguimiento y documentación que conectan todo el ecosistema educativo.",
        "resources": [
            "VINHTRIAGE",
            "Sistema VINH (Vertical, Interno, Horizontal)",
            "RCV – Registro Conexión Vertical",
            "RGI – Registro Gestión Interna",
            "RCH – Registro Convivencia Horizontal",
            "Evaluaciones VH20",
            "Plataforma digital de recursos",
            "Base de datos (Google Sheets)",
            "Panel de seguimiento en tiempo real",
            "Algoritmos de análisis de comportamiento",
            "Reportes automáticos",
            "Sistema de alertas",
            "Clasificación de casos",
        ],
    },
]


SPOTLIGHT_SECTIONS = [
    {
        "title": "Biblioteca institucional curada",
        "description": "Más de 115 recursos pedagógicos, socioemocionales e institucionales organizados por perfil, área y prioridad.",
    },
    {
        "title": "Implementación por etapas",
        "description": "Ruta clara para adoptar el sistema con docentes, directivos, familias y estudiantes sin fricción operativa.",
    },
    {
        "title": "Seguimiento y alertas",
        "description": "Instrumentos para observación, intervención, reporte de casos y mejora continua en la comunidad educativa.",
    },
]


NEWS_EVENTS = [
    {
        "id": "jornada-capacitacion",
        "type": "Capacitación",
        "title": "Jornada de formación para implementación institucional",
        "date": "18 de junio · 9:00 a.m.",
        "summary": "Sesión virtual para equipos directivos y coordinadores sobre integración del sistema en el PEI y manejo de protocolos.",
    },
    {
        "id": "lanzamiento-aula",
        "type": "Novedad",
        "title": "Nuevas guías de regulación emocional en aula",
        "date": "Disponible ahora",
        "summary": "Colección ampliada de actividades, instrumentos de observación y material gráfico para docentes de primaria y secundaria.",
    },
    {
        "id": "foro-familias",
        "type": "Evento",
        "title": "Foro para familias sobre acompañamiento emocional en casa",
        "date": "27 de junio · 6:30 p.m.",
        "summary": "Espacio de orientación para padres y cuidadores con estrategias prácticas de comunicación, prevención y apoyo al estudiante.",
    },
]


IMPLEMENTATION_STEPS = [
    {
        "step": "01",
        "title": "Diagnóstico institucional",
        "description": "Identificamos perfiles, áreas y recursos prioritarios para tu institución educativa.",
    },
    {
        "step": "02",
        "title": "Activación del catálogo",
        "description": "Organizamos el acceso a materiales descargables por audiencia, formato y propósito pedagógico.",
    },
    {
        "step": "03",
        "title": "Seguimiento y mejora continua",
        "description": "Conectamos reportes, alertas y novedades para sostener la implementación en el tiempo.",
    },
]


def infer_format(title: str) -> str:
    lowered = title.lower()
    if any(token in lowered for token in ["infograf", "material gráfico"]):
        return "PDF"
    if any(token in lowered for token in ["panel", "base de datos", "sistema", "algoritmos"]):
        return "XLSX"
    if any(token in lowered for token in ["audiovis", "video", "narrativas"]):
        return "MP4"
    return "DOCX"


def infer_type(title: str) -> str:
    lowered = title.lower()
    if any(token in lowered for token in ["manual", "guía", "ruta", "currículo"]):
        return "Guía"
    if any(token in lowered for token in ["evaluaciones", "rúbricas", "indicadores", "medición"]):
        return "Instrumento"
    if any(token in lowered for token in ["sistema", "panel", "base de datos", "reportes", "alertas"]):
        return "Herramienta"
    if any(token in lowered for token in ["infograf", "cartillas", "material gráfico"]):
        return "Material visual"
    return "Plantilla"


def build_resources() -> List[Dict[str, object]]:
    resources: List[Dict[str, object]] = []
    for section_index, section in enumerate(SECTIONS):
        titles = section["resources"]
        for item_index, title in enumerate(titles):
            slug = str(uuid5(NAMESPACE_URL, f"{section['key']}::{title}"))
            file_format = infer_format(title)
            resources.append(
                {
                    "id": slug,
                    "title": title,
                    "slug": slug,
                    "description": f"{title}. Recurso diseñado para {section['profile'].lower()} dentro del ecosistema institucional.",
                    "audience_key": section["key"],
                    "audience_label": section["label"],
                    "profile_label": section["profile"],
                    "area_label": section["label"],
                    "resource_type": infer_type(title),
                    "format": file_format,
                    "file_size": f"{1.2 + ((section_index + item_index) % 7) * 0.4:.1f} MB",
                    "featured": item_index < 3,
                }
            )
    return resources


RESOURCES = build_resources()


def build_portal_overview() -> Dict[str, object]:
    return {
        "hero": {
            "eyebrow": "Área educativa · Catálogo oficial",
            "title": "Recursos para instituciones educativas",
            "subtitle": "Ecosistema completo de materiales socioemocionales, pedagógicos e institucionales para transformar comunidades educativas.",
        },
        "stats": [
            {"label": "Áreas", "value": "8"},
            {"label": "Recursos", "value": "115+"},
            {"label": "Perfiles", "value": "7"},
        ],
        "profiles": [
            {
                "key": section["key"],
                "label": section["label"],
                "profile": section["profile"],
                "description": section["description"],
                "resource_count": len(section["resources"]),
            }
            for section in SECTIONS
        ],
        "spotlights": SPOTLIGHT_SECTIONS,
        "implementation_steps": IMPLEMENTATION_STEPS,
        "news_events": NEWS_EVENTS,
        "featured_resources": [resource for resource in RESOURCES if resource["featured"]][:8],
    }


PORTAL_OVERVIEW = build_portal_overview()