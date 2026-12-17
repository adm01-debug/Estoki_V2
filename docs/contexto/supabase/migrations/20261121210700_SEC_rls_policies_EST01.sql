DROP POLICY IF EXISTS "Authenticated users can manage suppliers" ON public.suppliers;

CREATE POLICY "Authenticated users can manage suppliers" ON public.suppliers FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view suppliers" ON public.suppliers;

CREATE POLICY "Authenticated users can view suppliers" ON public.suppliers FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage reorder suggestions" ON public.reorder_suggestions;

CREATE POLICY "Authenticated users can manage reorder suggestions" ON public.reorder_suggestions FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view reorder suggestions" ON public.reorder_suggestions;

CREATE POLICY "Authenticated users can view reorder suggestions" ON public.reorder_suggestions FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage stock alerts" ON public.stock_alerts;

CREATE POLICY "Authenticated users can manage stock alerts" ON public.stock_alerts FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view stock alerts" ON public.stock_alerts;

CREATE POLICY "Authenticated users can view stock alerts" ON public.stock_alerts FOR SELECT TO authenticated USING (true);
