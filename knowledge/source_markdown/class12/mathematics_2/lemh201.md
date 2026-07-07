



<!-- Start of picture text -->
INTEGRALS         225<br><!-- End of picture text -->

# **Chapter 7** 

## **INTEGRALS** 

- **_Just as a mountaineer climbs a mountain – because it is there, so a good mathematics student studies new material because it is there._** _—_ **_JAMES B. BRISTOL_** � 

### **7.1  Introduction** 

Differential Calculus is centred on the concept of the derivative. The original motivation for the derivative was the problem of defining tangent lines to the graphs of functions and calculating the slope of such lines. Integral Calculus is motivated by the problem of defining and calculating the area of the region bounded by the graph of the functions. 

If a function _f_ is differentiable in an interval I, i.e., its derivative _f_ ′exists at each point of I, then a natural question arises that given _f_ ′at each point of I, can we determine the function? The functions that could possibly have given function as a derivative are called anti derivatives (or primitive) of the function. Further, the formula that gives 



**G .W. Leibnitz (1646 -1716)** 

all these anti derivatives is called the **_indefinite integral_** of the function and such process of finding anti derivatives is called integration. Such type of problems arise in many practical situations. For instance, if we know the instantaneous velocity of an object at any instant, then there arises a natural question, i.e., can we determine the position of the object at any instant? There are several such practical and theoretical situations where the process of integration is involved. The development of integral calculus arises out of the efforts of solving the problems of the following types: 

- (a) the problem of finding a function whenever its derivative is given, 

- (b) the problem of finding the area bounded by the graph of a function under certain conditions. 

These  two problems lead to the two forms of the integrals, e.g., indefinite and definite integrals, which together constitute the **_Integral Calculus_** . 

Reprint 2026-27 

##### 226 MATHEMATICS 

There is a connection, known as the **_Fundamental Theorem of Calculus_** , between indefinite integral and definite integral which makes the definite integral as a practical tool for science and engineering. The definite integral is also used to solve many interesting problems from various disciplines like economics, finance and probability. 

In this Chapter, we shall confine ourselves to the study of indefinite and definite integrals and their elementary properties including some techniques of integration. 

### **7.2  Integration as an Inverse Process of Differentiation** 

Integration is the inverse process of differentiation. Instead of differentiating a function, we are given the derivative of a function and asked to find its primitive, i.e., the original function. Such a process is called _integration_ or _anti differentiation_ . Let us consider the following examples: 



We observe that in (1), the function cos _x_ is the derived function of sin _x_ . We say 

3 _x_ that sin _x_ is an anti derivative (or an integral) of cos _x_ . Similarly, in (2) and (3), and 3 _e_<sup>_x_</sup> are the anti derivatives (or integrals) of _x_<sup>2</sup> and _e_<sup>_x_</sup> , respectively. Again, we note that for any real number C, treated as constant function, its derivative is zero and hence, we can write (1), (2) and (3) as follows : 



Thus, anti derivatives (or integrals) of the above cited functions are not unique. Actually, there exist infinitely many anti derivatives of each of these functions which can be obtained by choosing C arbitrarily from the set of real numbers. For this reason C is customarily referred to as **_arbitrary constant_** . In fact, C is the **_parameter_** by varying which one gets different anti derivatives (or integrals) of the given function. 

_d_ More generally, if there is a function F such that F ( _x_ ) = _f_ ( _x_ ) , ∀ _x_ ∈ I (interval), _dx_ then for any arbitrary real number C, (also called _constant of integration_ ) 



Reprint 2026-27 

INTEGRALS         227 

Thus, {F + C, C ∈ **R** } denotes a family of anti derivatives of _f_ . 

**_Remark_** Functions with same derivatives differ by a constant. To show this, let _g_ and _h_ be two functions having the same derivatives on an interval I. 

Consider the function _f_ = _g_ – _h_ defined by _f_ ( _x_ ) = _g_ ( _x_ ) – _h_ ( _x_ ), ∀ _x_ ∈ I 

Then 

or 



_f_ ′ ( _x_ ) = 0, ∀ _x_ ∈ I by hypothesis, 

i.e., the rate of change of _f_ with respect to _x_ is zero on I and hence _f_ is constant. 

In view of the above remark, it is justified to infer that the family {F + C, C ∈ **R** } provides all possible anti derivatives of _f_ . 

> We introduce a new symbol, namely, ∫ _f_ ( _x_ ) _dx_ which will represent the entire class of anti derivatives read as the indefinite integral of _f_ with respect to _x_ . Symbolically, we write ∫ _f_ ( _x_ ) _dx_ = F ( _x_ ) + C . 

_dy_ **Notation** Given that _dx_<sup>=</sup> _f_ ( _x_ ) , we write _y_ = ∫ _f_ ( _x_ ) _dx_ . 

For the sake of convenience, we mention below the following symbols/terms/phrases with their meanings as given in the Table (7.1). 

**Table 7.1** 

|**Symbols/Terms/Phrases**|**Meaning**|
|---|---|
|( )<br>_f x dx_<br>∫|Integral of_f_with respect to_x_|
|_f_(_x_) in<br>( )<br>_f x dx_<br>∫|Integrand|
|_x_in<br>( )<br>_f x dx_<br>∫|Variable of integration|
|Integrate|Find the  integral|
|An integral of_f_|A function F such that<br>F′(_x_) =_f_(_x_)|
|Integration|The process of finding the integral|
|Constant of Integration|Any real number C, considered as<br>constant function|



Reprint 2026-27 

228 MATHEMATICS 

We already know the formulae for the derivatives of many important functions. From these formulae, we can write down immediately the corresponding formulae (referred to as standard formulae) for the integrals of these functions, as listed below which will be used to find integrals of other functions. 

#### **Derivatives** 

#### **Integrals (Anti derivatives)** 





<!-- Start of picture text -->
(i)   = xn  ; xn dx = + C ,  n ≠ –1<br>dx  n + 1  ∫ n + 1<br>Particularly, we note that<br>d<br>dx ( x ) = 1  ; ∫ dx = x + C<br>d<br>(ii) dx (sin x ) = cos x  ; ∫ cos x dx = sin x + C<br>d<br>(iii) dx ( – cos x ) = sin x  ; ∫ sin x dx = – cos x + C<br>(iv) dxd (tan x ) = sec2 x  ; ∫ sec2 x dx = tan x + C<br>(v) dxd ( – cot x ) = cosec2 x  ; ∫ cosec2 x dx = – cot x + C<br>d<br>(vi) dx (sec x ) = sec x tan x  ; ∫ sec x tan x dx = sec x + C<br>d<br>(vii) dx ( – cosec x ) = cosec x cot x  ; ∫ cosec x cot x dx = – cosec x + C<br>d – 1 1 dx – 1<br>sin x = = sin x + C<br>(viii) dx ( ) 1 – x 2  ; ∫ 1 – x 2<br>d – cos– 1 x = 1 dx = – cos – 1 x + C<br>(ix) dx ( ) 1 – x 2  ; ∫ 1 – x 2<br><!-- End of picture text -->

Reprint 2026-27 

INTEGRALS         229 



<mark>�</mark><sup>**<mark>Note</mark>**In practice, we normally do not mention the interval over which the various</sup> functions are defined. However, in any specific problem one has to keep it in mind. 

#### **7.2.1** **_Some properties of indefinite integral_** 

In this sub section, we shall derive some properties of indefinite integrals. 

- (I) The process of differentiation and integration are inverses of each other in the sense of the following results : 



**Proof** Let F be any anti derivative of _f_ , i.e., 



Similarly, we note that 





where C is arbitrary constant called constant of integration. 

- (II) Two indefinite integrals with the same derivative lead to the same family of curves and so they are equivalent. 

Reprint 2026-27 

230 MATHEMATICS 

**Proof** Let _f_ and _g_ be two functions such that 





<mark>�</mark><sup>**<mark>Note</mark>**The equivalence of the families{</sup> ∫ _f_ ( _x_ ) _dx_ + C1,C1 ∈ **R** } and {∫ _g_ ( _x_ ) _dx_ + C2,C2 ∈ **R** } is customarily expressed by writing ∫ _f_ ( _x_ ) _dx_ = ∫ _g_ ( _x_ ) _dx_ , without mentioning the parameter. 





On the otherhand, we find that 



Thus, in view of Property (II), it follows by (1) and (2)  that 



Reprint 2026-27 

INTEGRALS         231 





(V) Properties (III) and (IV) can be generalised to a finite number of functions _f_ 1, _f_ 2, ..., _fn_ and the real numbers, _k_ 1, _k_ 2, ..., _kn_ giving 



To find an anti derivative of a given function, we search intuitively for a function whose derivative is the given function. The search for the requisite function for finding an anti derivative is known as integration by the method of inspection. We illustrate it through some examples. 

**Example 1** Write an anti derivative for each of the following functions using the method of inspection: 



#### **Solution** 

(i) We look for a function whose derivative is cos 2 _x_ . Recall that 





(ii) We look for a function whose derivative is 3 _x_<sup>2</sup> + 4 _x_<sup>3</sup> . Note that 



Therefore, an anti derivative of 3 _x_<sup>2</sup> + 4 _x_<sup>3</sup> is _x_<sup>3</sup> + _x_<sup>4</sup> . 

Reprint 2026-27 

##### 232 MATHEMATICS 

(iii) We know that 



**Example 2** Find the following integrals: 



#### **Solution** 

<mark>A</mark><sup>**<mark>Note</mark>**From now onwards, we shall write only one constant of integration in the</sup> final answer. 

(ii) We have 



Reprint 2026-27 

INTEGRALS         233 



**Example 3** Find the following integrals: 



**Solution** 





**Example 4** Find the anti derivative F of _f_ defined by _f_ ( _x_ ) = 4 _x_<sup>3</sup> – 6, where F (0) = 3 **Solution** One anti derivative of _f_ ( _x_ ) is _x_<sup>4</sup> – 6 _x_ since 



Therefore, the anti derivative F is given by 



Reprint 2026-27 

234 MATHEMATICS 

Given that F(0) = 3, which gives, 

3 = 0 – 6 × 0 + C    or    C = 3 

Hence, the required anti derivative is the unique function F defined by F( _x_ ) = _x_<sup>4</sup> – 6 _x_ + 3. 

#### **_Remarks_** 

- (i) We see that if F is an anti derivative of _f_ , then so is F + C, where C is any constant. Thus, if we know one anti derivative F of a function _f_ , we can write down an infinite number of anti derivatives of _f_ by adding any constant to F expressed by F( _x_ )  + C, C ∈ **R** . In applications, it is often necessary to satisfy an additional condition which then determines a specific value of C giving unique anti derivative of the given function. 

- (ii) Sometimes, F is not expressible in terms of elementary functions viz., polynomial, logarithmic, exponential, trigonometric functions and their inverses etc. We are therefore blocked for finding ∫ _f_ ( _x_ ) _dx_ . For example, it is not possible to find 

∫ _e– x_ 2 _dx_ by inspection since we can not find a function whose derivative is _e– x_ 2 (iii) When the variable of integration is denoted by a variable other than _x_ , the integral formulae are modified accordingly. For instance 



### **<mark>EXERCISE 7.1</mark>** 

Find an anti derivative (or integral) of the following functions by the method of inspection. 

**1.** sin 2 _x_ **2.** cos 3 _x_ **3.** _e_<sup>2</sup><sup>_x_</sup> **4.** ( _ax_ + _b_ )<sup>2</sup> **5.** sin 2 _x_ – 4 _e_<sup>3</sup><sup>_x_</sup> Find the following integrals in Exercises 6 to 20: 



Reprint 2026-27 

INTEGRALS         235 



### **7.3  Methods of Integration** 

In previous section, we discussed integrals of those functions which were readily obtainable from derivatives of some functions. It was based on inspection, i.e., on the search of a function F whose derivative is _f_ which led us to the integral of _f_ . However, this method, which depends on inspection, is not very suitable for many functions. Hence, we need to develop additional techniques or methods for finding the integrals by reducing them into standard forms. Prominent among them are methods based on: 

1. Integration by Substitution 

2. Integration using Partial Fractions 

3. Integration by Parts 

#### **7.3.1** **_Integration by substitution_** 

In this section, we consider the method of integration by substitution. 

> The given integral ∫ _f_ ( _x_ ) _dx_ can be transformed into another form by changing the independent variable _x_ to _t_ by substituting _x_ = _g_ ( _t_ ). 

Reprint 2026-27 

236 MATHEMATICS 



This change of variable formula is one of the important tools available to us in the name of integration by substitution. It is often important to guess what will be the useful substitution. Usually, we make a substitution for a function whose derivative also occurs in the integrand as illustrated in the following examples. 

**Example 5** Integrate the following functions w.r.t. _x_ : 



#### **Solution** 

(i) We know that derivative of _mx_ is _m_ . Thus, we make the substitution _mx_ = _t_ so that _mdx_ = _dt_ . 



(ii) Derivative of _x_<sup>2</sup> + 1 is 2 _x_ . Thus, we use the substitution _x_<sup>2</sup> + 1 = _t_ so that 2 _x dx_ = _dt_ . 





Again, we make another substitution tan _t_ = _u_ so that sec<sup>2</sup> _t dt_ = _du_ 

Reprint 2026-27 

INTEGRALS         237 

Therefore, 

Hence, 



**Alternatively** , make the substitution tan _x_ = _t_ 





Now, we discuss some important integrals involving trigonometric functions and their standard integrals using substitution technique. These will be used later without reference. 



We have 



Put  cos _x_ = _t_ so that sin _x dx_ = – _dt_ 



- **(ii)** **_x dx_ = log sin** **_x_ + C** ∫<sup>**cot**</sup> 



Reprint 2026-27 

##### 238 

MATHEMATICS 

Put  sin _x_ = _t_ so that cos _x dx_ = _dt_ 

Then 



- **(iii)** ∫<sup>**sec**</sup> **_x dx_ = log sec** **_x_ + tan** **_x_ + C** We have 



Put sec _x_ + tan _x_ = _t_ so that sec _x_ (tan _x_ + sec _x_ ) _dx_ = _dt_ 



- **(iv)** ∫<sup>**cosec**</sup> **_x dx_ = log cosec** **_x_ – cot** **_x_ + C** We have 



Put cosec _x_ + cot _x_ = _t_ so that – cosec _x_ (cosec _x_ + cot _x_ ) _dx_ = _dt_ 



= log cosec _x –_ cot _x_ + C 

**Example 6** Find the following integrals: 



#### **Solution** 

(i) We have 



Put _t_ = cos _x_ so that _dt_ = – sin _x dx_ 

Reprint 2026-27 

INTEGRALS         239 

Therefore, 



(ii) Put _x_ + _a_ = _t_ . Then _dx_ = _dt_ . Therefore 





where,  C = – C1 sin _a_ + _a_ cos _a_ , is another arbitrary constant. 



Reprint 2026-27 

240 MATHEMATICS 





Integrate the functions in Exercises 1 to 37: 

Reprint 2026-27 

INTEGRALS         241 



Choose the correct answer in Exercises 38 and 39. 



#### **7.3.2** **_Integration using trigonometric identities_** 

When the integrand involves some trigonometric functions, we use some known identities to find the integral as illustrated through the following example. 



Reprint 2026-27 

242 MATHEMATICS 

#### **Solution** 

(i) Recall the identity cos 2 _x_ = 2 cos<sup>2</sup> _x_ – 1, which gives 



1 (ii) Recall the identity sin _x_ cos _y_ = (Why?) 2<sup>[sin (</sup><sup>_x_+</sup><sup>_y_) + sin (</sup><sup>_x_–</sup><sup>_y_)]</sup> 

Then 

= 



(iii) From the identity sin 3 _x_ = 3 sin _x_ – 4 sin<sup>3</sup> _x_ , we find that 



Put cos _x_ = _t_ so that – sin _x dx_ = _dt_ 



**_Remark_** It can be shown using trigonometric identities that both answers are equivalent. 

Reprint 2026-27 

INTEGRALS         243 

### **<mark>EXERCISE 7.3</mark>** 

Find the integrals of the functions in Exercises 1 to 22: 



<!-- Start of picture text -->
1. sin 2  (2 x  + 5) 2. sin 3 x  cos 4 x 3. cos 2 x  cos 4 x  cos 6 x<br>4. sin 3  (2 x +  1) 5. sin 3 x  cos 3 x 6. sin  x  sin 2 x  sin 3 x<br>1 – cos x cos x<br>7. sin 4 x  sin 8 x 8. 9.<br>1 + cos x 1 + cos x<br>sin 2 x<br>10. sin 4 x 11. cos 4  2 x 12.<br>1 + cos x<br>cos 2 x – cos 2α cos x – sin x<br>13. 14. 15. tan 3  2 x  sec 2 x<br>cos x – cos α 1 + sin 2 x<br>3 3 2<br>sin x + cos x cos 2 x + 2sin x<br>16. tan 4 x 17. sin 2 x cos2 x 18. cos2 x<br>1 cos 2 x<br>19. sin x cos3 x 20. cos x + sin x 2 21. sin  – 1  (cos  x )<br>( )<br>1<br>22.<br>cos ( x – a ) cos ( x – b )<br>Choose the correct answer in Exercises 23 and 24.<br>sin 2 x − cos2 x<br>23. ∫ 2 2 dx is equal to<br>sin x cos x<br>(A) tan  x  + cot  x  + C (B) tan  x  + cosec  x  + C<br>(C) – tan  x  + cot  x  + C (D) tan  x  + sec  x  + C<br>ex (1+ x )<br>24. ∫ 2 x dx equals<br>cos ( e x )<br>(A) – cot ( ex x ) + C (B) tan ( xe x ) + C<br>(C) tan ( e x ) + C (D) cot ( e x ) + C<br><!-- End of picture text -->

### **7.4  Integrals of Some Particular Functions** 

In this section, we mention below some important formulae of integrals and apply them for integrating many other related standard integrals: 



Reprint 2026-27 

244 MATHEMATICS 



We now prove the above results: 



- **(2)** In view of (1) above, we have 



Reprint 2026-27 

INTEGRALS         245 



<mark>�</mark><sup>**<mark>Note</mark>**The technique used in (1) will be explained in Section 7.5.</sup> 

**(3)** Put _x_ = _a_ tan θ. Then _dx_ = _a_ sec<sup>2</sup> θ _d_ θ. 



**(5)** Let _x_ = _a_ sinθ. Then _dx_ = _a_ cosθ dθ. 



**(6)** Let _x_ = _a_ tan θ. Then _dx_ = _a_ sec<sup>2</sup> θ dθ. 



Reprint 2026-27 

246 MATHEMATICS 



Applying these standard formulae, we now obtain some more formulae which are useful from applications point of view and can be applied directly to evaluate other integrals. 



and hence can be evaluated. 

**(8) To find the integral of the type** , proceeding as in (7), we 

obtain the integral using the standard formulae. 





To determine A and B, we equate from both sides the coefficients of _x_ and the constant terms. A and B are thus obtained and hence the integral is reduced to one of the known forms. 

Reprint 2026-27 

INTEGRALS         247 



as in (9) and transform the integral into known standard forms. Let us illustrate the above methods by some examples. 

**Example 8** Find the following integrals: 



**Solution** 



**Example 9** Find the following integrals : 



#### **Solution** 

(i) We have _x_<sup>2</sup> – 6 _x +_ 13 = _x_<sup>2</sup> – 6 _x_ + 3<sup>2</sup> – 3<sup>2</sup> + 13 = ( _x_ – 3)<sup>2</sup> + 4 



Reprint 2026-27 

##### 248 MATHEMATICS 

(ii) The given integral is of the form 7.4 (7). We write the denominator of the integrand, 





<!-- Start of picture text -->
dx 1 dx<br>Thus ∫ 3 x 2 + 13 x −10  = 3 ∫  x + 13 2 −  17 2<br> 6   6 <br>13<br>Put  x + = t . Then  dx  =  dt .<br>6<br>dx 1 dt<br>Therefore, ∫ 3 x 2 +13 x −10  = 3 ∫ t 2 − 17 2<br> 6 <br>17<br>t –<br>1 6<br>= 17 log 17 + C1<br>3× 2 × t +<br>6 6<br>13 17<br>x + –<br>1 6 6<br>= 17 log 13 17 + C1<br>x + +<br>6 6<br>1 6 x − 4<br>= log + C1<br>17 6 x + 30<br>1 3 x − 2 1 1<br><!-- End of picture text -->

Reprint 2026-27 

INTEGRALS         249 



**Example 10** Find the following integrals: 



#### **Solution** 

(i) Using the formula 7.4 (9), we express 



Equating the coefficients of _x_ and the constant terms from both sides, we get 



Reprint 2026-27 

250 MATHEMATICS 



and 





Using (2) and (3) in (1), we get 



(ii) This integral is of the form given in 7.4 (10). Let us express 



Equating the coefficients of _x_ and the constant terms from both sides, we get 



Reprint 2026-27 

INTEGRALS         251 









<!-- Start of picture text -->
3 x 2 1 1<br>1. x 6 +1 2. 1+ 4 x 2 3. 2 – x 2 +1<br>( )<br>1 3 x x 2<br>4. 9 – 25 x 2 5. 1 + 2 x 4 6. 1 − x 6<br>x – 1 x 2 sec2 x<br>7. x 2 – 1 8. x 6 + a 6 9. tan2 x  + 4<br><!-- End of picture text -->

Reprint 2026-27 

252 MATHEMATICS 



Choose the correct answer in Exercises 24 and 25. 



### **7.5  Integration by Partial Fractions** 

Recall that a rational function is defined as the ratio of two polynomials in the form 

P( _x_ <u>)</u> , where P ( _x_ ) and Q( _x_ ) are polynomials in _x_ and Q( _x_ ) ≠ 0. If the degree of P( _x_ ) Q( _x_ ) 

is less than the degree of Q( _x_ ), then the rational function is called proper, otherwise, it is called improper. The improper rational functions can be reduced to the proper rational 

Reprint 2026-27 

INTEGRALS         253 



how to integrate polynomials, the integration of any rational function is reduced to the integration of a proper rational function. The rational functions which we shall consider here for integration purposes will be those whose denominators can be factorised into 



is proper rational function. It is always possible to write the integrand as a sum of simpler rational functions by a method called partial fraction decomposition. After this, the integration can be carried out easily using the already known methods. The following Table 7.2 indicates the types of simpler partial fractions that are to be associated with various kind of rational functions. 

**Table 7.2** 

|**S.No.**|**Form of the rational function**|**Form**|**of the partial fraction**|
|---|---|---|---|
|**1.**|_px_<br>_q_<br>+<br>,_a_ ≠ _b_|A<br>+|B<br> <br>|
||( – ) ( – )<br>_x a_<br>_x b_<br>|_x – a_|_x – b_|
||_px_<br>_q_<br>+|A<br>+|B<br>|
|**2.**|2<br>( – )<br>_x_<br>_a_|_x – a_|(<br>)<br>2<br>_x – a_|
|**3**|2<br>_px_<br>_qx_<br>_r_<br>+<br>+|A<br>|B<br>C<br><br>+|
|**.**|( – ) (<br>) (<br>)<br>_x_<br>_a_<br>_x – b_<br>_x – c_|_x – a_<br>|_x – b_<br>_x – c_<br><br>|
|**4**|2<br>_px_<br>_qx_<br>_r_<br>+<br>+|A<br>+|B<br>C<br><br>+|
|**.**|2<br>( – ) (<br>)<br>_x_<br>_a_<br>_x – b_|_x – a_|2<br>(<br>)<br>_x – b_<br>_x – a_|
|**5**|2<br><br>_px_<br>_qx_<br>_r_<br>+<br>+|A<br>|B + C<br>_x_<br><br>|
|**.**|2<br>( – ) (<br>)<br>_x_<br>_a_<br>_x_<br>_bx_<br>_c_<br>+<br>+<br>where_x_<sup>2</sup>+_bx_+ c cannot be factorised f|_x – a_<br><br>urther|2<br>_x_<br>_bx_<br>_c_<br><br>+<br>+<br>,|



In the above table, A, B and C are real numbers to be determined suitably. 

Reprint 2026-27 

254 MATHEMATICS 



**Solution** The integrand is a proper rational function. Therefore, by using the form of partial fraction [Table 7.2 (i)], we write 



where, real numbers A and B are to be determined suitably. This gives 



Equating the coefficients of _x_ and the constant term, we get 

and 



Solving these equations, we get A =1 and B = – 1. Thus, the integrand is given by 

Therefore, 



**_Remark_** The equation (1) above is an identity, i.e. a statement true for all (permissible) values of _x_ . Some authors use the symbol ‘≡’ to indicate that the statement is an identity and use the symbol ‘=’ to indicate that the statement is an equation, i.e., to indicate that the statement is true only for certain values of _x_ . 



_x_ 2 +1 **Solution** Here the integrand _x_ 2 _–_ 5 _x_ + 6 is not proper rational function, so we divide _x_<sup>2</sup> + 1 by _x_<sup>2</sup> – 5 _x_ + 6 and find that 

Reprint 2026-27 

INTEGRALS         255 



Equating the coefficients of _x_ and constant terms on both sides, we get A + B = 5 and 3A + 2B = 5. Solving these equations, we get A = – 5  and B = 10 

Thus, 

Therefore, 





**Solution** The integrand is of the type as given in Table 7.2 (4). We write 



Comparing coefficient of _x_<sup>2</sup> , _x_ and constant term on both sides, we get A + C = 0, 4A + B + 2C = 3 and 3A + 3B + C = – 2. Solving these equations, we get 



Therefore, 

Reprint 2026-27 

256 MATHEMATICS 



Then 

Write 



So that _y_ = A ( _y_ + 4) + B ( _y_ + 1) 

Comparing coefficients of _y_ and constant terms on both sides, we get A + B = 1 and 4A + B = 0, which give 

Thus, 

Therefore, 



In the above example, the substitution was made only for the partial fraction part and not for the integration part. Now, we consider an example, where the integration involves a combination of the substitution method and the partial fraction method. 

3sin <u>φ</u> _–_ 2) cos <u>φ</u> **Example 15** Find ∫ 5<sup><u>(</u></sup> _–_ cos2φ _–_ 4 sin φ _d_ φ **Solution** Let _y_ = sinφ 

Then 

_dy_ = cosφ _d_ φ 

Reprint 2026-27 

INTEGRALS         257 



Therefore, 

Now, we write 

Therefore, 3 _y_ – 2 = A ( _y_ – 2) + B 

Comparing the coefficients of _y_ and constant term, we get A = 3 and B – 2A = – 2, which gives A = 3 and B = 4. 

Therefore, the required integral is given by 



**Solution** The integrand is a proper rational function. Decompose the rational function into partial fraction [Table 2.2(5)]. Write 

Therefore, 



Reprint 2026-27 

258 MATHEMATICS 

Equating the coefficients of _x_<sup>2</sup> , _x_ and of constant term of both sides, we get A + B =1, 2B + C = 1 and A + 2C = 1. Solving these equations, we get 





### **<mark>EXERCISE 7.5</mark>** 

Integrate the rational functions in Exercises 1 to 21. 



cos _x_ **17.** [Hint : Put sin _x_ = _t_ ] (1 – sin _x_ ) (2 – sin _x_ ) 

Reprint 2026-27 

INTEGRALS         259 



Choose the correct answer in each of the Exercises 22 and 23. 



### **7.6  Integration by Parts** 

In this section, we describe one more method of integration, that is found quite useful in integrating products of functions. 

If _u_ and _v_ are any two differentiable functions of a single variable _x_ (say). Then, by the product rule of differentiation, we have 



Integrating both sides, we get 

or 

Let 



Reprint 2026-27 

260 MATHEMATICS 

Therefore, expression (1) can be rewritten as 

i.e., 



If we take _f_ as the first function and _g_ as the second function, then this formula may be stated as follows: 

**“The integral of the product of two functions = (first function) × (integral of the second function) – Integral of [(differential coefficient of the first function)** **_×_ (integral of the second function)]”** 

**Example 17** Find ∫ _x_ cos _x dx_ 

**Solution** Put _f_ ( _x_ ) = _x_ (first function) and _g_ ( _x_ ) = cos _x_ (second function). Then, integration by parts gives 



Suppose, we take 



Thus, it shows that the integral _x_ cos _x dx_ is reduced to the comparatively more ∫ complicated integral having more power of _x_ . Therefore, the proper choice of the first function and the second function is significant. 

#### **_Remarks_** 

(i) It is worth mentioning that integration by parts is not applicable to product of functions in all cases. For instance, the method does not work for _x_ sin _x dx_ . ∫ The reason is that there does not exist any function whose derivative is _x_ sin _x_ . 

- (ii) Observe that while finding the integral of the second function, we did not add any constant of integration. If we write the integral of the second function cos _x_ 

Reprint 2026-27 

INTEGRALS         261 

as sin _x_ + _k_ , where _k_ is any constant, then 



= _x_ (sin _x_ + _k_ ) − cos _x – kx_ + C = _x_ sin _x_ + cos _x_ + C 

This shows that adding a constant to the integral of the second function is superfluous so far as the final result is concerned while applying the method of integration by parts. 

(iii) Usually, if any function is a power of _x_ or a polynomial in _x_ , then we take it as the first function. However, in cases where other function is inverse trigonometric function or logarithmic function, then we take them as first function. **Example 18** Find ∫ log _x dx_ 

**Solution** To start with, we are unable to guess a function whose derivative is log _x_ . We take log _x_ as the first function and the constant function 1 as the second function. Then, the integral of the second function is _x_ . 

Hence, 



_x_ **Example 19** Find ∫ _x e dx_ 

**Solution** Take first function as _x_ and second function as _e_<sup>_x_</sup> . The integral of the second function is _e_<sup>_x_</sup> . 

Therefore, 







**Solution** Let first function be sin<sup>– 1</sup> _x_ and second function be 



Put _t_ =1 – _x_<sup>2</sup> . Then _dt_ = – 2 _x dx_ 

Reprint 2026-27 

262 

MATHEMATICS 

Therefore, 

Hence, 



**Alternatively** , this integral can also be worked out by making substitution sin<sup>–1</sup> _x_ = θ and then integrating by parts. 



**Solution** Take _e_<sup>_x_</sup> as the first function and sin _x_ as second function. Then, integrating by parts, we have 



Taking _e_<sup>_x_and cos</sup><sup>_x_as the first and second functions, respectively, in I</sup> 1<sup>, we get</sup> 



Substituting the value of I1 in (1), we get 

Hence, 



**Alternatively** , above integral can also be determined by taking sin _x_ as the first function and _e_<sup>_x_</sup> the second function. 

**7.6.1** **_Integral of the type_** _ex_ [ _f_ ( _x_ ) + _f_ ′ ( _x_ )] _dx_ ∫ 



Taking _f_ ( _x_ ) and _e_<sup>_x_</sup> as the first function and second function, respectively, in I1 and integrating it by parts, we have I1 = _f_ ( _x_ ) _e_<sup>_x_</sup> _–_ ∫ _f_ ′( _x_ ) _exdx_ + C Substituting I1 in (1), we get 



Reprint 2026-27 

INTEGRALS         263 



#### **Solution** 







′ Thus, the given integrand is of the form _e_<sup>_x_</sup> [ _f_ ( _x_ ) + _f_ ( _x_ )]. 



### **<mark>EXERCISE 7.6</mark>** 

Integrate the functions in Exercises 1 to 22. 



Reprint 2026-27 

264 

MATHEMATICS 



Choose the correct answer in Exercises 23 and 24. 





**7.6.2** **_Integrals of some more types_** 

Here, we discuss some special types of standard integrals based on the technique of integration  by parts : 



Taking constant function 1 as the second function and integrating by parts, we have 



Reprint 2026-27 

INTEGRALS         265 

or 



or 



Similarly, integrating other two integrals by parts, taking constant function 1 as the second function, we get 





**Alternatively** , integrals (i), (ii) and (iii) can also be found by making trigonometric substitution _x_ = _a_ secθ in (i), _x_ = _a_ tanθ in (ii) and _x_ = _a_ sinθ in (iii) respectively. 

**Example 23** Find ∫ _x_ 2 + 2 _x_ + 5 _dx_ **Solution** Note that 



**Example 24** Find 3 − 2 _x_ − _x_ 2 _dx_ ∫ 



Reprint 2026-27 

266 MATHEMATICS 

Put _x_ + 1 = _y_ so that _dx_ = _dy_ . 



### **<mark>EXERCISE 7.7</mark>** 

Integrate the functions in Exercises 1 to 9. 



Choose the correct answer in Exercises 10 to 11. 



Reprint 2026-27 

INTEGRALS         267 

### **7.7   Definite Integral** 

In the previous sections, we have studied about the indefinite integrals and discussed few methods of finding them including integrals of some special functions. In this section, we shall study what is called definite integral of a function. The definite integral 

_b_ has a unique value. A definite integral is denoted by (<sup>_x_</sup> )<sup>_dx_</sup> , where _a_ is called the ∫ _a_<sup>_f_</sup> 

lower limit of the integral and _b_ is called the upper limit of the integral. The definite integral is introduced either as the limit of a sum or if it has an anti derivative F in the interval [ _a_ , _b_ ], then its value is the difference  between the values of F at the end points, i.e., F _(b)_ – F _(a)_ . 

### **7.8  Fundamental Theorem of Calculus** 

#### **7.8.1** **_Area function_** 

_b_ We have defined (<sup>_x_</sup> )<sup>_dx_</sup> as the area of ∫ _a_<sup>_f_</sup> 

the region bounded by the curve _y_ = _f_ ( _x_ ), the ordinates _x_ = _a_ and _x_ = _b_ and _x_ -axis. Let _x_ 

_x_ be a given point in [ _a_ , _b_ ]. Then (<sup>_x_</sup> )<sup>_dx_</sup> ∫ _a_<sup>_f_</sup> 

represents the area of the light shaded region in Fig 7.1 [Here it is assumed that _f_ ( _x_ ) > 0 for _x_ ∈ [ _a_ , _b_ ], the assertion made below is equally true for other functions as well]. The area of this shaded region depends upon the value of _x_ . 



<!-- Start of picture text -->
Fig 7.1<br><!-- End of picture text -->

In other words, the area of this shaded region is a function of _x_ . We denote this function of _x_ by A( _x_ ). We call the function A( _x_ ) as _Area function_ and is given by 



Based on this definition, the two basic fundamental theorems have been given. However, we only state them as their proofs are beyond the scope of this text book. 

#### **7.8.2** **_First fundamental theorem of integral calculus_** 

**Theorem 1** Let _f_ be a continuous function on the closed interval [ _a_ , _b_ ] and let A ( _x_ ) be the area function. Then **A ′ (** **_x_ ) =** **_f_ (** **_x_ ),** for all **_x_ ∈ [** **_a_ ,** **_b_ ]** . 

Reprint 2026-27 

##### 268 MATHEMATICS 

#### **7.8.3** **_Second fundamental theorem of integral calculus_** 

We state below an important theorem which enables us to evaluate definite integrals by making use of anti derivative. 

**Theorem 2** Let _f_ be continuous function defined on the closed interval [ _a_ , _b_ ] and F be 

**_b b_** an anti derivative of _f_ . Then ∫ **_a_**<sup>**_f_**</sup> **(**<sup>**_x_**</sup> **)**<sup>**_dx_**=</sup><sup>**[F(**</sup> **_x_**<sup>**)]**</sup> **_a_**<sup>**=**</sup> **F (** **_b_ ) – F(** **_a_ )** . 

#### **_Remarks_** 

- _b_ 

- (i) In words, the Theorem 2 tells us that (<sup>_x_</sup> )<sup>_dx_</sup> = (value of the anti derivative F ∫ _a_<sup>_f_</sup> 

- of _f_ at the upper limit _b_ – value of the same anti derivative at the lower limit _a_ ). 

- (ii) This theorem is very useful, because it gives us a method of calculating the definite integral more easily, without calculating the limit of a sum. 

- (iii) The crucial operation in evaluating a definite integral is that of finding a function whose derivative is equal to the integrand. This strengthens the relationship between differentiation and integration. 

- _b_ 

- (iv) In (<sup>_x_</sup> )<sup>_dx_</sup> , the function _f_ needs to be well defined and continuous in [ _a_ , _b_ ]. ∫ _a_<sup>_f_</sup> 

1 3 For instance, the consideration of definite integral<sup>∫</sup> −2 _x_<sup>(</sup> _x_ 2 –1) 2 _dx_ is erroneous 1 2 2 since the function _f_ expressed by _f_ ( _x_ ) = _x_ ( _x_ –1) is not defined in a portion – 1 < _x_ < 1 of the closed interval [– 2, 3]. 

_b_ **Steps for calculating** (<sup>_x_</sup> )<sup>_dx_</sup> . ∫ _a_<sup>_f_</sup> 

- (i) Find the indefinite integral ∫ _f_ ( _x_ ) _dx_ . Let this be F( _x_ ). There is no need to keep integration constant C because if we consider F( _x_ ) + C instead of F( _x_ ), we get 

   - _b b_ 

   - ∫ _a_<sup>_f_</sup> (<sup>_x_</sup> )<sup>_dx_</sup> = [F ( _x_ ) + C] _a_ = [F( _b_ ) + C] – [F( _a_ ) + C] = F( _b_ ) – F( _a_ ) . Thus, the arbitrary constant disappears in evaluating the value of the definite integral. 

- _b_ 

- (ii) Evaluate F( _b_ ) – F( _a_ ) = [F ( _x_ )]<sup>_b_</sup> _a_ , which is the value of (<sup>_x_</sup> )<sup>_dx_</sup> . ∫ _a_<sup>_f_</sup> 

   - We now consider some examples 

Reprint 2026-27 

INTEGRALS         269 

**Example 25** Evaluate the following integrals: 



#### **Solution** 







Therefore, by the second fundamental theorem of calculus, we have 





Reprint 2026-27 

270 MATHEMATICS 



Using partial fraction, we get 





Therefore, by the second fundamental theorem of calculus, we have 





1 Put sin 2 _t_ = _u_ so that 2 cos 2 _t dt_ = _du_ or cos 2 _t dt_ = 2<sup>_du_</sup> 

So 



Therefore, by the second fundamental theorem of integral calculus 



### **<mark>EXERCISE 7.8</mark>** 

Evaluate the definite integrals in Exercises 1 to 20. 



Reprint 2026-27 

INTEGRALS         271 



Choose the correct answer in Exercises 21 and 22. 



### **7.9  Evaluation of Definite Integrals by Substitution** 

In the previous sections, we have discussed several methods for finding the indefinite integral. One of the important methods for finding the indefinite integral is the method of substitution. 

_b_ To evaluate (<sup>_x_</sup> )<sup>_dx_</sup> , by substitution, the steps could be as follows: ∫ _a_<sup>_f_</sup> 

1. Consider the integral without limits and substitute, _y_ = _f_ ( _x_ ) or _x_ = _g_ ( _y_ ) to reduce the given integral to a known form. 

2. Integrate the new integrand with respect to the new variable without mentioning the constant of integration. 

3. Resubstitute for the new variable and write the answer in terms of the original variable. 

4. Find the values of answers obtained in (3) at the given limits of integral and find the difference of the values at the upper and lower limits. 

Reprint 2026-27 

272 

MATHEMATICS 

<mark>�</mark><sup>**<mark>Note</mark>**In order to quicken this method, we can proceed as follows: After</sup> performing steps 1, and 2, there is no need of step 3. Here, the integral will be kept in the new variable itself, and the limits of the integral will accordingly be changed, so that we can perform the last step. 

Let us illustrate this by examples. 



**Solution** Put _t_ = _x_<sup>5</sup> + 1, then _dt_ = 5 _x_<sup>4</sup> _dx_ . 

Therefore, 

Hence, 



**Alternatively** , first we transform the integral and then evaluate the transformed integral with new limits. 

Let _t_ = _x_<sup>5</sup> + 1. Then _dt_ = 5 _x_<sup>4</sup> _dx_ . Note that, when _x_ = – 1, _t_ = 0 and when _x_ = 1, _t_ = 2 Thus,  as _x_ varies from – 1 to 1, _t_ varies from 0 to 2 





Reprint 2026-27 

INTEGRALS         273 

1 **Solution** Let _t_ = tan<sup>– 1</sup> _x_ , then _dt_ = 2 _dx_ . The new limits are, when _x_ = 0, _t_ = 0 and 1+ _x_ 

π π when _x_ = 1, _t_ = . Thus, as _x_ varies from 0 to 1, _t_ varies from 0 to . 4 4 



Therefore 

Evaluate the integrals in Exercises 1 to 8 using substitution. 

Choose the correct answer in Exercises 9 and 10. 







### **7.10  Some Properties of Definite Integrals** 

We list below some important properties of definite integrals. These will be useful in evaluating the definite integrals more easily. 



Reprint 2026-27 

274 MATHEMATICS 



We give the proofs of these properties one by one. 

**Proof of P0** It follows directly by making the substitution _x_ = _t_ . 

**Proof of P1** Let F be anti derivative of _f_ . Then, by the second fundamental theorem of 

_b a_ calculus, we have _f_ ( _x_ ) _dx_ = F ( _b_ ) – F ( _a_ ) = – [F ( _a_ ) − F ( _b_ )] = − _f_ ( _x_ ) _dx_ ∫ _a_ ∫ _b a_ Here, we observe that, if _a_ = _b_ , then ∫ _a_<sup>_f_</sup> (<sup>_x_</sup> )<sup>_dx_=</sup> 0 . 

**Proof of P2** Let F be anti derivative of _f_ . Then 

and 





This proves the property P2. 

**Proof of P3** Let _t_ = _a_ + _b_ – _x_ . Then _dt_ = – _dx_ . When _x_ = _a_ , _t_ = _b_ and when _x_ = _b_ , _t_ = _a_ . Therefore 



Reprint 2026-27 

INTEGRALS         275 



**Proof of P4** Put _t_ = _a_ – _x_ . Then _dt_ = – _dx_ . When _x_ = 0, _t_ = _a_ and when _x_ = _a_ , _t_ = 0. Now proceed as in P3. 







**Proof of P7** Using P2, we have 



Let 

_t_ = – _x_ in the first integral on the right hand side. _dt_ = – _dx_ . When _x_ = – _a_ , _t_ = _a_ and when _x_ = 0, _t_ = 0. Also _x_ = – _t_ . 

Therefore 



Reprint 2026-27 

276 MATHEMATICS 

(i) Now, if _f_ is an even function, then _f_ (– _x_ ) = _f_ ( _x_ ) and so (1) becomes 



(ii) If _f_ is an odd function, then _f_ (– _x_ ) = – _f_ ( _x_ ) and so (1) becomes 





**Solution** We note that _x_<sup>3</sup> – _x_ ≥ 0 on [– 1, 0] and _x_<sup>3</sup> – _x_ ≤ 0 on [0, 1] and that _x_<sup>3</sup> – _x_ ≥ 0 on [1, 2]. So by P2 we write 



**Solution** We observe that sin<sup>2</sup> _x_ is an even function. Therefore, by P7 (i), we get 



Reprint 2026-27 

INTEGRALS         277 



> π _x_ sin _x_ **Example 30** Evaluate ∫ 0 1+ cos2 _x dx_ 

> π _x_ sin _x_ **Solution** Let I = ∫ 0 1 + cos2 _x dx_ . Then, by P4, we have 

or 

or 



Put cos _x_ = _t_ so that – sin _x dx_ = _dt_ . When _x_ = 0, _t_ = 1 and when _x_ = π, _t_ = – 1. Therefore, (by P1) we get 



1 5 4 **Solution** Let I =<sup>∫</sup> −1<sup>sin</sup> _x_ cos _x dx_ . Let _f_ ( _x_ ) = sin<sup>5</sup> _x_ cos<sup>4</sup> _x_ . Then 

_f_ (– _x_ ) = sin<sup>5</sup> (– _x_ ) cos<sup>4</sup> (– _x_ ) = – sin<sup>5</sup> _x_ cos<sup>4</sup> _x_ = – _f_ ( _x_ ), i.e., _f_ is an odd function. Therefore, by P7 (ii), I = 0 

Reprint 2026-27 

278 MATHEMATICS 





Then, by P4 



Adding (1) and (2), we get 



Reprint 2026-27 

INTEGRALS         279 







Adding the two values of I, we get 



π Put 2 _x_ = _t_ in the first integral. Then 2 _dx_ = _dt_ , when _x_ = 0, _t_ = 0 and when _x_ = , 2 

_t_ = π. 



Reprint 2026-27 

280 

MATHEMATICS 

### **<mark>EXERCISE 7.10</mark>** 

By using the properties of definite integrals, evaluate the integrals in Exercises 1 to 19. 



_a a_ **19.** Show that ∫ 0 _f_ ( _x_ ) _g_ ( _x_ ) _dx_ = 2 ∫ 0 _f_ ( _x_ ) _dx_ , if _f_ and _g_ are defined as _f_ ( _x_ ) = _f_ ( _a_ – _x_ ) and _g_ ( _x_ ) + _g_ ( _a_ – _x_ ) = 4 

Choose the correct answer in Exercises 20 and 21. 



Reprint 2026-27 

INTEGRALS         281 

### **_Miscellaneous Examples_** 

**Example 35** Find ∫ cos 6 _x_ 1 + sin 6 _x dx_ 

**Solution** Put _t_ = 1 + sin 6 _x_ , so that _dt_ = 6 cos 6 _x dx_ 



Therefore 





**Solution** We have 





Now express 



Reprint 2026-27 

282 MATHEMATICS 

So 





Again, substituting (3) in (1), we have 



In the first integral, let us take 1 as the second function. Then integrating it by parts, we get 



_dx_ Again, consider , take 1 as the second function and integrate it by parts, ∫ log _x_ 



Reprint 2026-27 

INTEGRALS         283 

Putting (2) in (1), we get 



**Example 39** Find ∫  cot _x_ + tan _x_  _dx_ **Solution** We have 



Put tan _x_ = _t_<sup>2</sup> , so that sec<sup>2</sup> _x dx_ = 2 _t dt_ 





sin 2 _x_ cos 2 _x_ **Solution** Let I = _dx_ ∫ 9 – cos4 2 _x_ 

Reprint 2026-27 

284 MATHEMATICS 

Put cos<sup>2</sup> (2 _x_ ) = _t_ so that 4 sin 2 _x_ cos 2 _x dx_ = – _dt_ 





Therefore 



Integrating both integrals on righthand side, we get 



Reprint 2026-27 

INTEGRALS         285 

or 



### **_Miscellaneous Exercise on Chapter 7_** 

Integrate the functions in Exercises 1 to 23. 



Reprint 2026-27 

286 MATHEMATICS 



Evaluate the definite integrals in Exercises 24 to 31. 



Prove the following (Exercises 32 to 37) 



Choose the correct answers in Exercises 38 to 40 



Reprint 2026-27 

INTEGRALS         287 





_b_ **40.** If _f_ ( _a_ + _b_ – _x_ ) = _f_ ( _x_ ), then<sup>_f_</sup> (<sup>_x_</sup> )<sup>_dx_</sup> is equal to ∫ _a_<sup>_x_</sup> 



### **_Summary_** 

- <sup>Integration is the inverse process of differentiation. In the differential calculus,</sup> we are given a function and we have to find the derivative or differential of this function, but in the integral calculus, we are to find a function whose differential is given. Thus, integration is a process which is the inverse of differentiation. 







�<sup>**Some standard integrals**</sup> 



Reprint 2026-27 

288 

MATHEMATICS 



�<sup>**Integration by partial fractions**</sup> 

P( _x_ <u>)</u> Recall that a rational function is ratio of two polynomials of the form Q( _x_ )<sup>,</sup> 

where P( _x_ ) and Q ( _x_ ) are polynomials in _x_ and Q ( _x_ ) ≠ 0. If degree of the polynomial P ( _x_ ) is greater than the degree of the polynomial Q ( _x_ ), then we 



polynomial in _x_ and degree of P1 ( _x_ ) is less than the degree of Q( _x_ ). T( _x_ ) 





Reprint 2026-27 

INTEGRALS         289 

||2<br>_px_<br>_qx_<br>_r_<br>+<br>+|A<br>B<br>C<br><br>|
|---|---|---|
|3.|(<br>) (<br>) (<br>)<br>_x_<br>_a_<br>_x_<br>_b_<br>_x_<br>_c_<br>−<br>−<br>−<br>=|_x_<br>_a_<br>_x_<br>_b_<br>_x_<br>_c_<br>+<br>+<br>−<br>−<br>−|
||2<br>_px_<br>_qx_<br>_r_<br>+<br>+|A<br>B<br>C<br><br>|
|4.|2<br>(<br>) (<br>)<br>_x_<br>_a_<br>_x_<br>_b_<br>−<br>−<br>=|2<br>(<br>)<br>_x_<br>_a_<br>_x_<br>_b_<br>_x_<br>_a_<br>+<br>+<br>−<br>−<br>−|
||2<br>_px_<br>_qx_<br>_r_<br>+<br>+|A<br>B + C<br>_x_<br>|
|5.|2<br>(<br>) (<br>)<br>_x_<br>_a_<br>_x_<br>_bx_<br>_c_<br>−<br>+<br>+<br>=|2<br>_x_<br>_a_<br>_x_<br>_bx_<br>_c_<br>+<br>−<br>+<br>+|



where _x_<sup>2</sup> + _bx_ + _c_ can not be factorised further. 

�<sup>**Integration by substitution**</sup> 

A change in the variable of integration often reduces an integral to one of the fundamental integrals. The method in which we change the variable to some other variable is called the method of substitution. When the integrand involves some trigonometric functions, we use some well known identities to find the integrals. Using substitution technique, we obtain the following standard integrals. 

> (i) ∫ tan _x dx_ = log sec _x_ + C (ii) ∫ cot _x dx_ = log sin _x_ + C 

> (iii) ∫ sec _x dx_ = log sec _x_ + tan _x_ + C 

> (iv) ∫ cosec _x dx_ = log cosec _x_ − cot _x_ + C 

�<sup>**Integrals of some special functions**</sup> 



�<sup>**Integration by parts**</sup> For given functions _f_ 1 and _f_ 2, we have 

Reprint 2026-27 

290 MATHEMATICS 

, i.e., the 

integral of the product of two functions = first function × integral of the second function – integral of {differential coefficient of the first function × integral of the second function}. Care must be taken in choosing the first function and the second function. Obviously, we must take that function as the second function whose integral is well known to us. 

> _x_ ′ _x_ � _e_ [ _f_ ( _x_ ) + _f_ ( _x_ )] _dx_ = _e f_ ( _x_ ) _dx_ + C ∫ ∫ �<sup>**Some special types of integrals**</sup> 



transformed into standard form by expressing 





_d_ 2 _px_ + _q_ = A ( _ax_ + _bx_ + _c_ ) + B = A (2 _ax_ + _b_ ) + B , where A and B are _dx_ determined by comparing coefficients on both sides. 

_b_ �<sup>We have defined</sup> (<sup>_x_</sup> )<sup>_dx_</sup> as the area of the region bounded by the curve ∫ _a_<sup>_f_</sup> _y_ = _f_ ( _x_ ), _a_ ≤ _x_ ≤ _b_ , the _x_ -axis and the ordinates _x_ = _a_ and _x_ = _b_ . Let _x_ be a 

Reprint 2026-27 

INTEGRALS         291 

_x_ given point in [ _a_ , _b_ ]. Then ∫ _a_<sup>_f_</sup> (<sup>_x_</sup> )<sup>_dx_</sup> represents the **Area function** A ( _x_ ). This concept of area function leads to the Fundamental Theorems of Integral Calculus. 

- <sup>**First fundamental theorem of integral calculus**</sup> 

_x_ Let the area function be defined by A( _x_ ) = ∫ _a_<sup>_f_</sup> (<sup>_x_</sup> )<sup>_dx_</sup> for all _x_ ≥ _a_ , where 

the function _f_ is assumed to be continuous on [ _a_ , _b_ ]. Then A′ ( _x_ ) = _f_ ( _x_ ) for all _x_ ∈ [ _a_ , _b_ ]. 

- <sup>**Second fundamental theorem of integral calculus**</sup> Let _f_ be a continuous function of _x_ defined on the closed interval [ _a_ , _b_ ] and 

_d_ let F be another function such that F( _x_ ) = _f_ ( _x_ ) for all _x_ in the domain of _dx_ 



This is called the definite integral of _f_ over the range [ _a_ , _b_ ], where _a_ and _b_ are called the limits of integration, _a_ being the lower limit and _b_ the upper limit. 

**— — �** 

Reprint 2026-27 

