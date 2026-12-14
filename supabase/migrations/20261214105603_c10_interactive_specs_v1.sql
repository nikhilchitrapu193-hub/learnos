-- c10_interactive_specs_v1
-- Interactive widget settings for the Class 10 teaching entries (46 of 47;
-- MATH-C10CH01-003, the irrationality proof, has no widget).
-- The record only selects a calculator and its starting numbers. It adds no
-- lesson text: every value the widget shows is computed in the browser.
-- Also corrects one arithmetic error found while testing the AP widget:
-- MATH-C10CH05-003 gave the sum of 15 terms of 2, 5, 8, ... as 330.
-- 15/2 x 46 = 345. The entry is still ai_reviewed, so it was never served.
-- Idempotent: safe to run again.

UPDATE public.concept_teaching_entries e
SET interactive_spec = v.spec, updated_at = now()
FROM (VALUES
  ('MATH-C10CH01-002', '{"widget": "prime_factors", "initial": {"m": 140}, "variant": "single", "task": "Try 140, then any number you like. Do you ever end with a different set of primes?"}'::jsonb),
  ('MATH-C10CH01-004', '{"widget": "prime_factors", "initial": {"m": 96, "n": 404}, "task": "Pick two numbers and check that HCF x LCM equals their product."}'::jsonb),
  ('MATH-C10CH02-001', '{"widget": "polynomial_graph", "initial": {"p": 0, "q": 1, "r": 0, "s": -4}, "task": "Make the graph meet the x-axis 0 times, then once, twice and three times."}'::jsonb),
  ('MATH-C10CH02-002', '{"widget": "quadratic_graph", "initial": {"a": 1, "b": -5, "c": 6}, "task": "Compare the two roots with the sum and product boxes as you move the sliders."}'::jsonb),
  ('MATH-C10CH03-001', '{"widget": "linear_pair", "initial": {"a1": 1, "b1": 2, "c1": 4, "a2": 2, "b2": 4, "c2": 12}, "task": "These two lines never meet. Change one number so that they do."}'::jsonb),
  ('MATH-C10CH03-002', '{"widget": "linear_pair", "initial": {"a1": 1, "b1": 1, "c1": 5, "a2": 2, "b2": -1, "c2": 4}, "task": "Read the solution from the point where the lines cross, then check it in both equations."}'::jsonb),
  ('MATH-C10CH03-003', '{"widget": "linear_pair", "initial": {"a1": 2, "b1": -1, "c1": 1, "a2": 3, "b2": 1, "c2": 9}, "task": "Solve this pair by substitution on paper first, then compare with the crossing point."}'::jsonb),
  ('MATH-C10CH03-004', '{"widget": "linear_pair", "initial": {"a1": 1, "b1": 1, "c1": 5, "a2": 1, "b2": -1, "c2": 1}, "task": "Solve this pair by elimination on paper first, then compare with the crossing point."}'::jsonb),
  ('MATH-C10CH03-005', '{"widget": "linear_pair", "initial": {"a1": 2, "b1": 7, "c1": 3, "a2": 4, "b2": 14, "c2": 6}, "task": "Both equations give the same line. Change c2 and watch what happens to the solutions."}'::jsonb),
  ('MATH-C10CH04-001', '{"widget": "quadratic_graph", "initial": {"a": 1, "b": -2, "c": -3}, "task": "Set a to 0. Is it still a quadratic equation?"}'::jsonb),
  ('MATH-C10CH04-002', '{"widget": "quadratic_graph", "initial": {"a": 1, "b": -5, "c": 6}, "task": "Find the roots by factorising on paper, then check where the curve crosses the x-axis."}'::jsonb),
  ('MATH-C10CH04-003', '{"widget": "quadratic_graph", "initial": {"a": 1, "b": 4, "c": 1}, "task": "Use the quadratic formula on paper for the equation shown, then compare with the roots here."}'::jsonb),
  ('MATH-C10CH04-004', '{"widget": "quadratic_graph", "initial": {"a": 2, "b": -4, "c": 5}, "task": "Find values of c that give two roots, then two equal roots, then no real roots."}'::jsonb),
  ('MATH-C10CH05-001', '{"widget": "ap_sequence", "initial": {"a": 5, "d": 3, "n": 8}, "task": "Make the bars go down instead of up. What did you change?"}'::jsonb),
  ('MATH-C10CH05-002', '{"widget": "ap_sequence", "initial": {"a": 4, "d": 3, "n": 20}, "task": "Work out the 20th term on paper before you read it below."}'::jsonb),
  ('MATH-C10CH05-003', '{"widget": "ap_sequence", "initial": {"a": 2, "d": 3, "n": 15}, "task": "Work out the sum of the first 15 terms on paper before you read it below."}'::jsonb),
  ('MATH-C10CH06-001', '{"widget": "similar_triangles", "initial": {"k": 1.5}, "task": "Change the scale factor. Which things change and which stay the same?"}'::jsonb),
  ('MATH-C10CH06-002', '{"widget": "similar_triangles", "initial": {"k": 1.5}, "task": "The angles never change here. Check that all three pairs of sides keep one ratio."}'::jsonb),
  ('MATH-C10CH06-003', '{"widget": "bpt", "initial": {"t": 0.4}, "task": "Move D along AB. Do the two ratios ever differ?"}'::jsonb),
  ('MATH-C10CH06-004', '{"widget": "right_triangle", "initial": {"angle": 35}, "task": "Change the angle and check the last box each time."}'::jsonb),
  ('MATH-C10CH06-005', '{"widget": "similar_triangles", "initial": {"k": 1.5}, "task": "Set the scale factor to 2. How many times larger is the area?"}'::jsonb),
  ('MATH-C10CH07-001', '{"widget": "coordinate_points", "initial": {"x1": 1, "y1": 2, "x2": 4, "y2": 6, "m": 1, "n": 1}, "task": "Find the distance AB on paper, then check."}'::jsonb),
  ('MATH-C10CH07-002', '{"widget": "coordinate_points", "initial": {"x1": 2, "y1": 3, "x2": 8, "y2": 7, "m": 1, "n": 1}, "task": "Change the ratio m : n and watch P slide along AB."}'::jsonb),
  ('MATH-C10CH08-001', '{"widget": "right_triangle", "initial": {"angle": 30}, "task": "Change the angle. Which ratios grow and which shrink?"}'::jsonb),
  ('MATH-C10CH08-002', '{"widget": "right_triangle", "initial": {"angle": 30}, "task": "Set the angle to 30, 45 and 60 degrees and note sin, cos and tan each time."}'::jsonb),
  ('MATH-C10CH08-003', '{"widget": "right_triangle", "initial": {"angle": 40}, "task": "Check that the fourth box stays equal to 1 for every angle."}'::jsonb),
  ('MATH-C10CH09-001', '{"widget": "heights_distances", "initial": {"angle": 60, "distance": 20, "eye": 0}, "task": "Predict the height for 45 degrees before you move the slider."}'::jsonb),
  ('MATH-C10CH09-002', '{"widget": "heights_distances", "initial": {"angle": 45, "distance": 40, "eye": 0}, "variant": "depression", "task": "The angle of depression from the top equals the angle shown at the ground. Why?"}'::jsonb),
  ('MATH-C10CH09-003', '{"widget": "heights_distances", "initial": {"angle": 30, "distance": 20, "eye": 1.5}, "task": "Set the eye height to 0, then to 1.5 m. What changes in the answer?"}'::jsonb),
  ('MATH-C10CH10-001', '{"widget": "circle_tangent", "initial": {"r": 5, "d": 5}, "task": "Move P inside, onto and outside the circle. Count the tangents each time."}'::jsonb),
  ('MATH-C10CH10-002', '{"widget": "circle_tangent", "initial": {"r": 5, "d": 13}, "task": "Triangle OAP has a right angle at A. Check PA using the Pythagoras theorem."}'::jsonb),
  ('MATH-C10CH10-003', '{"widget": "circle_tangent", "initial": {"r": 4, "d": 10}, "task": "Move P anywhere outside the circle. Are PA and PB ever different?"}'::jsonb),
  ('MATH-C10CH11-001', '{"widget": "sector", "initial": {"r": 7, "angle": 360}, "task": "Double the radius. What happens to the area of the circle?"}'::jsonb),
  ('MATH-C10CH11-002', '{"widget": "sector", "initial": {"r": 14, "angle": 90}, "task": "Predict the area for 180 degrees before you move the slider."}'::jsonb),
  ('MATH-C10CH11-003', '{"widget": "sector", "initial": {"r": 14, "angle": 90}, "task": "The segment is the sector with the triangle removed. Check the numbers."}'::jsonb),
  ('MATH-C10CH12-001', '{"widget": "solids", "initial": {"r": 3, "h": 10, "h2": 4}, "variant": "cylinder_cone", "task": "Which faces are hidden where the two solids join?"}'::jsonb),
  ('MATH-C10CH12-002', '{"widget": "solids", "initial": {"r": 3, "h": 10}, "variant": "cylinder_hemisphere", "task": "Add the two volumes on paper, then check."}'::jsonb),
  ('MATH-C10CH12-003', '{"widget": "solids", "initial": {"r": 3, "h": 4}, "variant": "sphere", "task": "Note the volume of this sphere. Then switch to a cylinder and find a radius and height that give the same volume."}'::jsonb),
  ('MATH-C10CH13-001', '{"widget": "grouped_data", "task": "Raise the frequency of the last class. Which way does the mean move?"}'::jsonb),
  ('MATH-C10CH13-002', '{"widget": "grouped_data", "task": "Find the class where the running total first reaches n/2."}'::jsonb),
  ('MATH-C10CH13-003', '{"widget": "grouped_data", "task": "Make a different class the tallest and watch the mode move."}'::jsonb),
  ('MATH-C10CH13-004', '{"widget": "grouped_data", "variant": "ogive", "task": "Follow the curve up to n/2 and read the median below it."}'::jsonb),
  ('MATH-C10CH14-001', '{"widget": "probability", "initial": {"red": 3, "other": 5}, "variant": "balls", "task": "Run 10 trials, then 1000. Which result is closer to the theory?"}'::jsonb),
  ('MATH-C10CH14-002', '{"widget": "probability", "initial": {"red": 3, "other": 7}, "variant": "balls", "task": "P(E) and P(not E) are shown below. What do they always add up to?"}'::jsonb),
  ('MATH-C10CH14-003', '{"widget": "probability", "initial": {"threshold": 6}, "variant": "die", "task": "Set k to 6, then to 0. What are the two probabilities?"}'::jsonb),
  ('MATH-C10CH14-004', '{"widget": "probability", "variant": "two_coins", "task": "List the four outcomes of two tosses on paper. How many have exactly one head?"}'::jsonb)
) AS v(concept_id, spec)
WHERE e.concept_id = v.concept_id
  AND e.interactive_spec IS DISTINCT FROM v.spec;

UPDATE public.concept_teaching_entries
SET attempt_answer = replace(attempt_answer, 'S₁₅ = 330', 'S₁₅ = 345'),
    attempt_hint_ladder = replace(attempt_hint_ladder::text, '15 × 23 = 330', '15 × 23 = 345')::jsonb,
    updated_at = now()
WHERE concept_id = 'MATH-C10CH05-003'
  AND (attempt_answer LIKE '%= 330%' OR attempt_hint_ladder::text LIKE '%= 330%');
