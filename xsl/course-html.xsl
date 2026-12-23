<?xml version="1.0" encoding="UTF-8"?>
<!--
  Numbers for the course site: Example 1.4.1, Definition 1.4.2, Figure 1.4.3, restarting in every section.

  PreTeXt counts sections by position, so with no Section 1.2 on the site it would call Section 1.4 "1.3".
  Here the number comes from the xml:id instead:
      <chapter xml:id="chapter-2">     is Chapter 2
      <section xml:id="section-2-3">   is Section 2.3   (put it inside chapter-2)
  Do not type the number in the title. Any other chapter or section (syllabus, worksheets) shows no number.

  Used by the "course" target in project.ptx. The levels are set in publication/publication.ptx (numbering).
  Written for PreTeXt 2.59.0; after changing the version in requirements.txt, check the numbers again.
-->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:pi="http://pretextbook.org/2020/pretext/internal"
    exclude-result-prefixes="pi">

<xsl:import href="./core/pretext-html.xsl"/>

<!-- The number of a chapter or section comes from its xml:id -->
<xsl:template match="chapter[starts-with(@xml:id, 'chapter-')]" mode="division-serial-number">
    <xsl:value-of select="substring-after(@xml:id, 'chapter-')"/>
</xsl:template>

<xsl:template match="section[starts-with(@xml:id, 'section-')]" mode="division-serial-number">
    <xsl:value-of select="substring-after(substring-after(@xml:id, 'section-'), '-')"/>
</xsl:template>

<!-- The other chapters and sections have no number -->
<xsl:template match="chapter[not(starts-with(@xml:id, 'chapter-'))]|section[not(starts-with(@xml:id, 'section-'))]" mode="serial-number"/>

<!-- Tables and figures there are only "Table 1", so they never look like part of Section 1.1. -->
<!-- (Same as the PreTeXt template with this name, except for the test; this course has no parts.) -->
<xsl:template name="block-structure-number">
    <xsl:param name="levels"/>
    <xsl:if test="not(ancestor::chapter[not(starts-with(@xml:id, 'chapter-'))])">
        <xsl:call-template name="truncate-pad-struct">
            <xsl:with-param name="struct" select="ancestor::*[@pi:block-struct][1]/@pi:block-struct"/>
            <xsl:with-param name="levels" select="$levels"/>
        </xsl:call-template>
    </xsl:if>
</xsl:template>

</xsl:stylesheet>
