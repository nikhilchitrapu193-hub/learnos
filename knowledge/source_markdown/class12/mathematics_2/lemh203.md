

300 MATHEMATICS 



<!-- Start of picture text -->
Chapter<br><!-- End of picture text -->

# **Chapter 9** 

## **DIFFERENTIAL  EQUATIONS** 

� **_He who seeks for methods without having a definite problem in mind seeks for the most part in vain. – D. HILBERT_** � 

#### **9.1  Introduction** 

In Class XI and in Chapter 5 of the present book, we discussed how to differentiate a given function _f_ with respect to an independent variable, i.e., how to find _f_ ′( _x_ ) for a given function _f_ at each _x_ in its domain of definition. Further, in the chapter on Integral Calculus, we discussed  how to find a function _f_ whose derivative is the function _g_ , which may also be formulated as follows: 

For a given function _g_ , find a function _f_ such that 



An equation of the form (1) is known as a _differential equation_ . A formal definition will be given later. 



**Henri Poincare (1854-1912 )** 

These equations arise in a variety of applications, may it be in Physics, Chemistry, Biology, Anthropology, Geology,  Economics etc. Hence, an indepth study of differential equations has assumed prime importance in all modern scientific investigations. 

In this chapter, we will study some basic concepts related to differential equation, general and particular solutions of a differential equation, formation of differential equations, some methods to solve a first order - first degree differential equation and some applications of differential equations in different areas. 

#### **9.2  Basic Concepts** 

We are already familiar with the equations of the type: 





Reprint 2026-27 

DIFFERENTIAL EQUATIONS 301 



Let us consider the equation: 



We see that equations (1), (2) and (3) involve independent and/or dependent variable (variables) only but equation (4) involves variables as well as derivative of the dependent variable _y_ with respect to the independent variable _x_ . Such an equation is called a _differential equation_ . 

In general, an equation involving  derivative (derivatives) of the dependent variable with respect to independent variable (variables) is called a differential equation. 

A differential equation involving derivatives of the dependent variable with respect to only one independent variable is called an ordinary differential equation, e.g., 



Of course, there are differential equations involving derivatives with respect to more than one independent variables, called partial differential equations but at this stage we shall confine ourselves to the study of ordinary differential equations only. Now onward, we will use the term ‘differential equation’ for ‘ordinary differential equation’. 

### <mark>�</mark><sup>**<mark>Note</mark>**</sup> 

1. We shall prefer to use the following notations for derivatives: 



2. For derivatives of higher order, it will be inconvenient  to use so many dashes 

_d n_ _<u>y</u>_ as supersuffix therefore, we use the notation _yn_ for _n_ th order derivative _dxn_ . 

##### **9.2.1.** **_Order of a differential equation_** 

Order of a differential equation is defined as the order of the highest order derivative of the dependent variable with respect to the independent variable involved in the given differential equation. 

Consider the following differential equations: 





Reprint 2026-27 

302 

MATHEMATICS 





The equations (6), (7) and (8) involve the highest derivative of first, second and third order respectively. Therefore, the order of these equations are 1, 2 and 3 respectively. 

##### **9.2.2** **_Degree of a differential equation_** 

To study the degree of a differential equation, the key point is that the differential equation must be a polynomial equation in derivatives, i.e., _y_ ′, _y_ ″, _y_ ″′ etc. Consider the following differential equations: 



We observe that equation (9) is a polynomial equation in _y_ ″′, _y_ ″ and _y_ ′, equation (10) is a polynomial equation in _y_ ′ (not a polynomial in _y_ though). Degree of such differential equations can be defined. But equation (11) is not a polynomial equation in _y_ ′ and degree of such a differential equation can not be defined. 

By the degree of a differential equation, when it is a polynomial equation in derivatives, we mean the highest power (positive integral index) of the highest order derivative involved in the given differential equation. 

In view of the above definition, one may observe that differential equations (6), (7), (8) and (9) each are of degree one, equation (10) is of degree two while the degree of differential equation (11) is not defined. 

<mark>�</mark><sup>**<mark>Note</mark>**Order and degree (if defined) of a differential equation are always</sup> positive integers. 



Reprint 2026-27 

DIFFERENTIAL EQUATIONS 

303 



**Example 1** Find the order and degree, if defined, of each of the following differential equations: 





##### **Solution** 

_dy_ (i) The highest order derivative present in the differential equation is _dx_<sup>, so its</sup> ′ _dy_ order is one. It is a polynomial equation in _y_ and the highest power raised to _dx_ is one, so its degree is one. 





_d_ 2 _<u>y</u>_ power raised to _dx_ 2 is one, so its degree is one. 

(iii) The highest order derivative present in the differential equation is _y_ ′′′ , so its order is three. The given differential equation is not a polynomial equation in its derivatives and so its degree is not defined. 

#### **<mark>EXERCISE 9.1</mark>** 

Determine order and degree (if defined) of differential equations given in Exercises 1 to 10. 





Reprint 2026-27 



###### 304 MATHEMATICS 



**11.** The degree of the differential equation 



**12.** The order of the differential equation 



#### **9.3.  General and Particular Solutions of a Differential Equation** 

In earlier Classes, we have solved the equations of the type: 



Solution of equations (1) and (2) are numbers, real or complex, that will satisfy the given equation i.e., when that number is substituted for the unknown _x_ in the given equation, L.H.S. becomes equal to the R.H.S.. 



In contrast to the first two equations, the solution of this differential equation is a function φ that will satisfy it i.e., when the function φ is substituted for the unknown _y_ (dependent variable) in the given differential equation, L.H.S. becomes equal to R.H.S.. 

The curve _y_ = φ ( _x_ ) is called the solution curve (integral curve) of the given differential equation. Consider the function given by 



where _a_ , _b_ ∈ **R** . When this function and its derivative are substituted in equation (3), L.H.S. = R.H.S.. So it is a solution of the differential equation (3). 





When this function and its derivative are substituted in equation (3) again L.H.S. = R.H.S.. Therefore φ1 is also a solution of equation (3). 



Reprint 2026-27 

305 

DIFFERENTIAL EQUATIONS 



Function φ consists of two arbitrary constants (parameters) _a_ , _b_ and it is called _general solution_ of the given differential equation. Whereas function φ1 contains no arbitrary constants but only the particular values of the parameters _a_ and _b_ and hence is called a _particular solution_ of the given differential equation. 

The solution which contains  arbitrary constants is called the _general solution_ ( _primitive_ ) of the differential equation. 

The solution free from arbitrary constants i.e., the solution obtained from the general solution by giving particular values to the arbitrary constants is called a _particular solution_ of the differential equation. 

**Example 2** Verify that the function _y_ = _e_<sup>– 3</sup><sup>_x_</sup> is a solution of the differential equation 



**Solution** Given function is _y_ = _e_<sup>– 3</sup><sup>_x_</sup> . Differentiating both sides of equation with respect to _x_ , we get 



Now, differentiating (1) with respect to _x_ , we have 

_d_ 2 _<u>y</u>_ = 9 _e_<sup>– 3</sup><sup>_x_</sup> _dx_ 2 _d_ 2 _<u>y</u> dy_ Substituting the values of _dx_ 2<sup>,</sup> _dx_ and _y_ in the given differential equation, we get 

L.H.S. = 9 _e_<sup>– 3</sup><sup>_x_</sup> + (–3 _e_<sup>– 3</sup><sup>_x_</sup> ) – 6. _e_<sup>– 3</sup><sup>_x_</sup> = 9 _e_<sup>– 3</sup><sup>_x_</sup> – 9 _e_<sup>– 3</sup><sup>_x_</sup> = 0 = R.H.S.. Therefore, the given function is a solution of the given differential equation. 

**Example 3** Verify that the function _y_ = _a_ cos _x_ + _b_ sin _x_ , where, _a_ , _b_ ∈ **R** is a solution 



**Solution** The given function is 



Differentiating both sides of equation (1) with respect to _x_ , successively, we get 





Reprint 2026-27 

306 MATHEMATICS 



_d_ 2 _<u>y</u>_ Substituting the values of _dx_ 2 and _y_ in the given differential equation, we get 

L.H.S. = (– _a_ cos _x_ – _b_ sin _x_ ) + ( _a_ cos _x_ + _b_ sin _x_ ) = 0 = R.H.S. 

Therefore, the given function is a solution of the given differential equation. 

#### **<mark>EXERCISE 9.2</mark>** 

In each of the Exercises 1 to 10 verify that the given functions (explicit or implicit) is a solution of the corresponding differential equation: 



**11.** The number of arbitrary constants in the general solution of a differential equation of fourth order are: 



**12.** The number of arbitrary constants in the particular solution of a differential equation of third order are: 



#### **9.4.  Methods of Solving First Order, First Degree Differential Equations** 

In this section we shall discuss three methods of solving first order first degree differential equations. 

**9.4.1** **_Differential equations with variables separable_** 

A first order-first degree differential equation is of the form 





Reprint 2026-27 

DIFFERENTIAL EQUATIONS 

307 



If F( _x_ , _y_ ) can be expressed as a product g ( _x_ ) _h_ ( _y_ ), where, _g_ ( _x_ ) is a function of _x_ and _h_ ( _y_ ) is a function of _y_ , then the differential equation (1) is said to be of variable separable type. The differential equation (1) then has the form 



If _h_ ( _y_ ) ≠ 0, separating the variables, (2) can be rewritten as 



Integrating both sides of (3), we get 



Thus, (4) provides the solutions of given differential equation in the form 



1 Here, H ( _y_ ) and G ( _x_ ) are the anti derivatives of _h_ ( _y_ )<sup>and</sup><sup>_g_(</sup><sup>_x_) respectively and</sup> C is the arbitrary constant. 

_dy x_ +1 **Example 4** Find the general solution of the differential equation = , ( _y_ ≠ 2) _dx_ 2 − _y_ 

**Solution** We have 



Separating the variables in equation (1), we get 

(2 – _y_ ) _dy_ = ( _x_ + 1) _dx_ ... (2) 

Integrating both sides of equation (2), we get 



or _x_<sup>2</sup> + _y_<sup>2</sup> + 2 _x_ – 4 _y_ + 2 C1 = 0 or _x_<sup>2</sup> + _y_<sup>2</sup> + 2 _x_ – 4 _y_ + C = 0, where C = 2C1 which is the general solution of equation (1). 



Reprint 2026-27 

308 MATHEMATICS 





**Solution** Since 1 + _y_<sup>2</sup> ≠ 0, therefore separating the variables, the given differential equation can be written as 



Integrating both sides of equation (1), we get 



or 

tan<sup>–1</sup> _y_ = tan<sup>–1</sup> _x_ + C 

which is the general solution of equation (1). 

_dy_ 2 **Example 6** Find the particular solution of the differential equation 4 _xy_ given _dx_<sup>= −</sup> that _y_ = 1, when _x_ = 0. 

**Solution** If _y_ ≠ 0, the given differential equation can be written as 



Integrating both sides of equation (1), we get 



Substituting _y_ = 1 and _x_ = 0 in equation (2), we get, C = – 1. 

Now substituting the value of C in equation (2), we get the particular solution of the 



**Example 7** Find the equation of the curve passing through the point (1, 1) whose differential equation is _x dy_ = (2 _x_<sup>2</sup> + 1) _dx_ ( _x_ ≠ 0). 



Reprint 2026-27 

DIFFERENTIAL EQUATIONS 

309 



**Solution** The given differential equation can be expressed as 

##### or 



Integrating both sides of equation (1), we get 

or 



Equation (2) represents the family of solution curves of the given differential equation but we are interested in finding the equation of a particular member of the family which passes through the point (1, 1). Therefore substituting _x_ = 1, _y_ = 1 in equation (2), we get C = 0. 

Now substituting the value of C in equation (2) we get the equation of the required curve as _y_ = _x_<sup>2</sup> + log | _x_ |. 

**Example 8** Find the equation of a curve passing through the point (–2, 3), given that 

2 _x_ the slope of the tangent to the curve at any point ( _x_ , _y_ ) is 2 . _y_ 

_dy_ **Solution** We know that the slope of the tangent to a curve is given by . _dx_ 



Separating the variables, equation (1) can be written as 



Integrating both sides of equation (2), we get 



_dy_ 

* The notation _dx_<sup>due to Leibnitz is extremely flexible and useful in many calculation and formal</sup> transformations, where, we can deal with symbols _dy_ and _dx_ exactly as if they were ordinary numbers. By treating _dx_ and _dy_ like separate entities, we can give neater expressions to many calculations. Refer: Introduction to Calculus and Analysis, volume-I page 172, By Richard Courant, Fritz John Spinger – Verlog New York. 



Reprint 2026-27 

310 MATHEMATICS 



Substituting _x_ = –2, _y_ = 3 in equation (3), we get C = 5. Substituting the value of C in equation (3), we get the equation of the required curve as 



**Example 9** In a bank, principal increases continuously at the rate of 5% per year. In how many years Rs 1000 double itself? 

**Solution** Let P be the principal at any time _t_ . According to the given problem, 



or 

separating the variables in equation (1), we get 

Integrating both sides of equation (2), we get 



Substituting the values of P and _t_ in (3), we get C = 1000. Therefore, equation (3), gives 



Let _t_ years be the time required to double the principal. Then 



#### **<mark>EXERCISE 9.3</mark>** 

For each of the differential equations in Exercises 1 to 10, find the general solution: 





Reprint 2026-27 

DIFFERENTIAL EQUATIONS 311 





**5.** ( _e_<sup>_x_</sup> + _e_<sup>–</sup><sup>_x_</sup> ) _dy_ – ( _e_<sup>_x_</sup> – _e_<sup>–</sup><sup>_x_</sup> ) _dx_ = 0 



**4.** sec<sup>2</sup> _x_ tan _y dx_ + sec<sup>2</sup> _y_ tan _x dy_ = 0 







For each of the differential equations in Exercises 11 to 14, find a particular solution satisfying the given condition: 





**15.** Find the equation of a curve passing through the point (0, 0) and whose differential ′ 

equation is _y_ = _e_<sup>_x_</sup> sin _x._ 



**17.** Find the equation of a curve passing through the point (0, –2) given that at any point ( _x_ , _y_ ) on the curve, the product of the slope of its tangent and _y_ coordinate of the point is equal to the _x_ coordinate of the point. 

**18.** At any point ( _x_ , _y_ ) of a curve, the slope of the tangent is twice the slope of the line segment joining the point of contact to the point (– 4, –3). Find the equation of the curve given that it passes through (–2, 1). 

**19.** The volume of spherical balloon being inflated changes at a constant rate. If initially its radius is 3 units and after 3 seconds it is 6 units. Find the radius of balloon after _t_ seconds. 



Reprint 2026-27 



###### 312 MATHEMATICS 

**20.** In a bank, principal increases continuously at the rate of _r_ % per year. Find the value of _r_ if Rs 100 double itself in 10 years (log _e_ 2 = 0.6931). 

**21.** In a bank, principal increases continuously at the rate of 5% per year. An amount of Rs 1000 is deposited with this bank, how much will it worth after 10 years ( _e_<sup>0.5</sup> = 1.648). 

**22.** In a culture, the bacteria count is 1,00,000. The number is increased by 10% in 2 hours. In how many hours will the count reach 2,00,000, if the rate of growth of bacteria is proportional to the number present? 

**23.** The general solution of the differential equation 







**9.4.2** **_Homogeneous differential equations_** 

Consider the following functions in _x_ and _y_ 





If we replace _x_ and _y_ by λ _x_ and λ _y_ respectively in the above functions, for any nonzero constant λ, we get 

F1 (λ _x_ , λ _y_ ) = λ<sup>2</sup> ( _y_<sup>2</sup> + 2 _xy_ ) = λ<sup>2</sup> F1 ( _x_ , _y_ ) 







Here, we observe that the functions F1, F2, F3 can be written in the form F(λ _x_ , λ _y_ ) = λ<sup>_n_</sup> F ( _x_ , _y_ ) but F4 can not be written in this form. This leads to the following definition: 

A function F( _x_ , _y_ ) is said to be _homogeneous function of degree n_ if 

F(λ _x_ , λ _y_ ) = λ<sup>_n_</sup> F( _x_ , _y_ ) for any nonzero constant λ. 

We note that in the above examples, F1, F2, F3 are homogeneous functions of degree 2, 1, 0 respectively but F4 is not a homogeneous function. 



Reprint 2026-27 

DIFFERENTIAL EQUATIONS 313 



We also observe that 



Therefore, a function F ( _x_ , _y_ ) is a homogeneous function of degree _n_ if 



_dy_ A differential equation of the form _dx_<sup>= F(</sup><sup>_x, y_)  is said to be</sup><sup>_homogenous_if</sup> F( _x_ , _y_ ) is a homogenous function of degree zero. 

To solve a homogeneous differential equation of the type 





_dy_ Substituting the value of _dx_<sup>from equation (3) in equation (1), we get</sup> 



Reprint 2026-27 

314 MATHEMATICS 



or 



Separating the variables in equation (4), we get 



Integrating both sides of equation (5), we get 

Equation (6) gives general solution (primitive) of the differential equation (1) when 

_<u>y</u>_ we replace _v_ by _x_<sup>.</sup> 



_dy_ **Example 10** Show that the differential equation ( _x_ – _y_ ) _dx_<sup>=</sup><sup>_x_+ 2</sup><sup>_y_is homogeneous</sup> and solve it. 

**Solution** The given differential equation can be expressed as 





Reprint 2026-27 

315 

DIFFERENTIAL EQUATIONS 



Therefore, F( _x_ , _y_ ) is a homogenous function of degree zero. So, the given differential equation is a homogenous differential equation. **Alternatively** , 



⎛ _<u>y</u>_ ⎞ R.H.S. of differential equation (2) is of the form _g_ ⎝<sup>⎜</sup> _x_ ⎠<sup>⎟and so it is a homogeneous</sup> 

function of degree zero. Therefore, equation (1) is a homogeneous differential equation. To solve it we make the substitution 



Differentiating equation (3) with respect to, _x_ we get 

_dy_ Substituting the value of _y_ and _dx_<sup>in equation (1) we get</sup> 

or 

or 

or 



Integrating both sides of equation (5), we get 

or 





Reprint 2026-27 

316 MATHEMATICS 



or or 

or or (Why?) 

_<u>y</u>_ Replacing _v_ by _x_<sup>, we get</sup> 

or 



which is the general solution of the differential equation (1) 

**Example 11** Show that the differential equation _x_ cos⎛⎜ _<u>y</u>_ ⎟⎞ _dy_ = _y_ cos⎜⎛ _<u>y</u>_ ⎟⎞ + _x_ is ⎝ _x_ ⎠ _dx_ ⎝ _x_ ⎠ homogeneous and solve it. **Solution** The given differential equation can be written as 





Reprint 2026-27 

DIFFERENTIAL EQUATIONS 

317 





Here 



Replacing _x_ by λ _x_ and _y_ by λ _y_ , we get 



Thus, F( _x_ , _y_ ) is a homogeneous function of degree zero. 

Therefore, the given differential equation is a homogeneous differential equation. To solve it we make the substitution 



Differentiating equation (2) with respect to _x_ , we get 



_dy_ Substituting the value of _y_ and _dx_<sup>in equation (1), we get</sup> 





Reprint 2026-27 

318 MATHEMATICS 



or sin _v_ = log | _x_ | + log |C| or sin _v_ = log |C _x_ | 

_<u>y</u>_ Replacing _v_ by _x_<sup>, we get</sup> 



which is the general solution of the differential equation (1). 

_x x_ ⎛ ⎞ **Example 12** Show that the differential equation 2 _y e y dx_ + ⎜⎝ _y_ − 2 _x e y_ ⎟⎠ _dy_ = 0 is homogeneous and find its particular solution, given that, _x_ = 0 when _y_ = 1. **Solution** The given differential equation can be written as 



Thus, F( _x_ , _y_ ) is a homogeneous function of degree zero. Therefore, the given differential equation is a homogeneous differential equation. 

To solve it, we make the substitution 



Differentiating equation (2) with respect to _y_ , we get 





Reprint 2026-27 

DIFFERENTIAL EQUATIONS 

319 



Substituting the value of _x_ and<sup>_dx_</sup> _dy_<sup>in equation (1), we get</sup> 



2 _e_<sup>0</sup> + log |1| = C ⇒ C = 2 Substituting the value of C in equation (3), we get 









Reprint 2026-27 

320 MATHEMATICS 









Reprint 2026-27 

DIFFERENTIAL EQUATIONS 

321 



#### **<mark>EXERCISE 9.4</mark>** 

In each of the Exercises 1 to 10, show that the given differential equation is homogeneous and solve each of them. 





For each of the differential equations in Exercises from 11 to 15, find the particular solution satisfying the given condition: 

**11.** ( _x_ + _y_ ) _dy_ + ( _x_ – _y_ ) _dx_ = 0; _y_ = 1 when _x_ = 1 

**12.** _x_<sup>2</sup> _dy_ + ( _xy_ + _y_<sup>2</sup> ) _dx_ = 0; _y_ = 1 when _x_ = 1 







Reprint 2026-27 



###### 322 MATHEMATICS 

**17.** Which of the following is a homogeneous differential equation? 

   - (A) (4 _x_ + 6 _y_ + 5) _dy_ – (3 _y_ + 2 _x_ + 4) _dx_ = 0 

   - (B) ( _xy_ ) _dx_ – ( _x_<sup>3</sup> + _y_<sup>3</sup> ) _dy_ = 0 

   - (C) ( _x_<sup>3</sup> + 2 _y_<sup>2</sup> ) _dx_ + 2 _xy dy_ = 0 

   - (D) _y_<sup>2</sup> _dx_ + ( _x_<sup>2</sup> – _xy_ – _y_<sup>2</sup> ) _dy_ = 0 

**9.4.3** **_Linear differential equations_** 

A differential equation of the from 



where, P and Q are constants or functions of _x_ only, is known as a first order linear differential equation. Some examples of the first order linear differential equation are 



Another form of first order linear differential equation is 



where, P1 and Q1 are constants or functions of _y_ only. Some examples of this type of differential equation are 



To solve the first order linear differential equation of the type 



Multiply both sides of the equation by a function of _x_ say _g_ ( _x_ ) to get 





Reprint 2026-27 

DIFFERENTIAL EQUATIONS 323 



Choose _g_ ( _x_ ) in such a way that R.H.S. becomes a derivative of _y_ . _g_ ( _x_ ). 



or ⇒ 

or 

Integrating both sides with respect to _x_ , we get 

or 

or 



P _dx_ On multiplying the equation (1) by _g_ ( _x_ ) = _e_<sup>∫</sup> , the L.H.S. becomes the derivative 

P _dx_ of some function of _x_ and _y_ . This function _g_ ( _x_ ) = _e_<sup>∫</sup> is called _Integrating Factor_ (I.F.)  of the given differential equation. 

Substituting the value of _g_ ( _x_ ) in equation (2), we get 

or 



Integrating both sides with respect to _x_ , we get 

or 



which is the general solution of the differential equation. 



Reprint 2026-27 

324 MATHEMATICS 



##### **Steps involved to solve first order linear differential equation:** 

- _dy_ 

- (i) Write the given differential equation in the form _dx_<sup>+</sup> P _y_ = Q where P, Q are constants or functions of _x_ only. 

- (ii) Find the Integrating Factor (I.F) = 

. 

- (iii) Write the solution of the given differential equation as 



_dx_ In case, the first order linear differential equation is in the form + P1 _x_ = Q1 , _dy_ 

where, P1 and Q1 are constants or functions of _y_ only. Then I.F = _e_<sup>P</sup> 1<sup>_dy_</sup> and the solution of the differential equation is given by 







Therefore 



Multiplying both sides of equation by I.F, we get 

or 



On integrating both sides with respect to _x_ , we get 

Let 





Reprint 2026-27 

325 



###### DIFFERENTIAL EQUATIONS 



or or or 



Substituting the value of I in equation (1), we get 

or 



which is the general solution of the given differential equation. 

_dy_ 2 **Example 15** Find the general solution of the differential equation _x dx_<sup>+</sup> 2 _y_ = _x_ ( _x_ ≠ 0) . **Solution** The given differential equation is 



Dividing both sides of equation (1) by _x_ , we get 







or _y_ = _x_ 4 which is the general solution of the given differential equation. 



Reprint 2026-27 

326 MATHEMATICS 



**Example 16** Find the general solution of the differential equation _y dx_ – ( _x_ + 2 _y_<sup>2</sup> ) _dy_ = 0. **Solution** The given differential equation can be written as 







Hence, the solution of the given differential equation is 

or 

or 

or 



which is a general solution of the given differential equation. 

**Example 17** Find the particular solution of the differential equation 









Hence, the solution of the differential equation is given by _y_ . sin _x_ = ∫ (2 _x_ + _x_<sup>2</sup> cot _x_ ) sin _x dx_ + C 



Reprint 2026-27 

DIFFERENTIAL EQUATIONS 

327 



or _y_ sin _x_ = ∫ 2 _x_ sin _x dx_ + ∫ _x_<sup>2</sup> cos _x dx_ + C 



or 

or or 

π Substituting _y_ = 0 and _x_ = in equation (1), we get 2 

or 

Substituting the value of C in equation (1), we get 

or 



which is the particular solution of the given differential equation. 

**Example 18** Find the equation of a curve passing through the point (0, 1). If the slope of the tangent to the curve at any point ( _x_ , _y_ ) is equal to the sum of the _x_ coordinate (abscissa) and the product of the _x_ coordinate and _y_ coordinate (ordinate) of that point. 

_dy_ **Solution** We know that the slope of the tangent to the curve is _dx_<sup>.</sup> 



_dy_ This is a linear differential equation of the type _dx_<sup>+</sup> P _y_ = Q , where P = – _x_ and Q = _x_ . 





Reprint 2026-27 

328 MATHEMATICS 



Hence, the solution of equation is given by 

Let 



− _x_ 2 Let = _t_ , then – _x dx_ = _dt_ or _x dx_ = – _dt_ . 2 

− _x_ 2 Therefore,       I = − _e dtt_ = − _et_ = – _e_ 2 ∫ Substituting the value of I in equation (2), we get 

or 



Now (3) represents the equation of family of curves. But we are interested in finding a particular member of the family passing through (0, 1). Substituting _x_ = 0 and _y_ = 1 in equation (3) we get 



Substituting the value of C in equation (3), we get 



which  is the equation of the required curve. 

#### **<mark>EXERCISE 9.5</mark>** 

For each of the differential equations given in Exercises 1 to 12, find the general solution: 





Reprint 2026-27 

DIFFERENTIAL EQUATIONS 

329 





**11.** _y dx_ + ( _x_ – _y_<sup>2</sup> ) _dy_ = 0 

For each of the differential equations given in Exercises 13 to 15, find a particular solution satisfying the given condition: 

- _dy_ π 

- **13.** + 2 _y_ tan _x_ = sin _x_ ; _y_ = 0 when _x_ = _dx_ 3 2 _dy_ 1 

- **14.** (1 + _x_ ) _dx_ + 2 _xy_ = 1+ _x_ 2 ; _y_ = 0 when _x_ = 1 **15.** _dy_ − 3 _y_ cot _x_ = sin 2 _x_ ; _y_ = 2 when _x_ = π _dx_ 2 

**16.** Find the equation of a curve passing through the origin given that the slope of the tangent to the curve at any point ( _x_ , _y_ ) is equal to the sum of the coordinates of the point. 

**17.** Find the equation of a curve passing through the point (0, 2) given that the sum of the coordinates of any point on the curve exceeds the magnitude of the slope of the tangent to the curve at that point by 5. 



**19.** The Integrating Factor of the differential equation 



**_Miscellaneous Examples_** 

**Example 19** Verify that the function _y_ = _c_ 1 _e_<sup>_ax_</sup> cos _bx_ + _c_ 2 _e_<sup>_ax_</sup> sin _bx,_ where _c_ 1, _c_ 2 are arbitrary constants is a solution of the differential equation 





Reprint 2026-27 

330 MATHEMATICS 



**Solution** The given function is 

_y_ = _e_<sup>_ax_</sup> [ _c_ 1 cos _bx_ + _c_ 2 sin _bx_ ] ... (1) 

Differentiating both sides of equation (1) with respect to _x_ , we get 



Differentiating both sides of equation (2) with respect to _x_ , we get 



= _eax_ [0 × sin _bx_ + 0cos _bx_ ] = _e_<sup>_ax_</sup> × 0 = 0  = R.H.S. Hence, the given function is a solution of the given differential equation. 

**Example 20** Find the particular solution of the differential equation log ⎛⎜ _dy_ ⎞⎟ = 3 _x_ + 4 _y_ ⎝ _dx_ ⎠ given that _y_ = 0 when _x_ = 0. 

**Solution** The given differential equation can be written as 





Reprint 2026-27 

DIFFERENTIAL EQUATIONS 331 



or 



Separating the variables, we get 



Substituting the value of C in equation (2), we get 4 _e_<sup>3</sup><sup>_x_</sup> + 3 _e_<sup>– 4</sup><sup>_y_</sup> – 7 = 0, which is a particular solution of the given differential equation. **Example 21** Solve the differential equation 



**Solution** The given differential equation can be written as 

or 



Dividing numerator and denominator on RHS by _x_<sup>2</sup> , we get 





Reprint 2026-27 

332 MATHEMATICS 



Clearly, equation (1) is a homogeneous differential equation of the form _dy_ = _g_ ⎛⎜ _<u>y</u>_ ⎟⎞ _dx_ ⎝ _x_ ⎠<sup>.</sup> To solve it, we make the substitution 





<!-- Start of picture text -->
dy dv<br>or v + x<br>dx  = dx<br>2<br>dv v cos v + v sin v<br>or v + x dx  = v sin v − cos v (using (1) and (2))<br>dv 2 v cos v<br>or x  =<br>dx v sin v − cos v<br>⎛ v sin v − cos v ⎞ 2  dx<br>or ⎜ ⎟ dv  =<br>⎝ v cos v ⎠ x<br>⎛ v sin v − cos v ⎞ 1<br>Therefore ∫ ⎜⎝ v cos v ⎟⎠ dv  = 2∫ x dx<br>1 1<br>or tan v dv − dv  = 2 dx<br>∫ ∫ v ∫ x<br>or log sec v − log | v |  = 2log | x | + log | C1 |<br>sec v<br>or log v x 2  = log |C1|<br>sec v<br>or 2 ... (3)<br>v x  = ± C1<br>y<br>Replacing  v  by<br>x  in equation (3), we get<br>⎛ y ⎞<br>sec⎜ ⎟<br>⎝ x ⎠<br>⎛ y ⎞ 2  = C where, C = ± C1<br>⎜ ⎟ ( x )<br>⎝ x ⎠<br>⎛ ⎞<br><!-- End of picture text -->



which is the general solution of the given differential equation. 



Reprint 2026-27 

DIFFERENTIAL EQUATIONS 

333 



**Example 22** Solve the differential equation 

(tan<sup>–1</sup> _y_ – _x_ ) _dy_ = (1 + _y_<sup>2</sup> ) _dx._ 

**Solution** The given differential equation can be written as 









Thus, the solution of the given differential equation is 



or I = _e_ tan−1 _y_ (tan<sup>–1</sup> _y_ –1) Substituting the value of I in equation (2), we get 



or _x =_ (tan −1 _y_ −1) + C _e_ − tan−1 _y_ 

which is the general solution of the given differential equation. 

#### **_Miscellaneous Exercise on Chapter 9_** 

**1.** For each of the differential equations given below, indicate its order and degree (if defined). 



Reprint 2026-27 

334 MATHEMATICS 





**2.** For each of the exercises given below, verify that the given function (implicit or explicit) is a solution of the corresponding differential equation. 



**3.** Prove that _x_<sup>2</sup> – _y_<sup>2</sup> = _c_ ( _x_<sup>2</sup> + _y_<sup>2</sup> )<sup>2</sup> is the general solution of differential equation ( _x_<sup>3</sup> – 3 _x y_<sup>2</sup> ) _dx_ = ( _y_<sup>3</sup> – 3 _x_<sup>2</sup> _y_ ) _dy_ , where _c_ is a parameter. 





**7.** Find the particular solution of the differential equation (1 + _e_<sup>2</sup><sup>_x_</sup> ) _dy_ + (1 + _y_<sup>2</sup> ) _e_<sup>_x_</sup> _dx_ = 0, given that _y_ = 1 when _x_ = 0. 





Reprint 2026-27 

DIFFERENTIAL EQUATIONS 335 



**9.** Find a particular solution of the differential equation  ( _x_ – _y_ ) ( _dx_ + _dy_ ) = _dx_ – _dy,_ given that _y_ = –1, when _x_ = 0. (Hint: put _x_ – _y_ = _t_ ) 



- _dy_ 

- **11.** Find a particular solution of the differential equation _dx_<sup>+</sup> _y_ cot _x_ = 4 _x_ cosec _x_ 



- _dy_ 

- **12.** Find a particular solution of the differential equation ( _x_ + 1) _dx_<sup>= 2</sup><sup>_e_–</sup><sup>_y_– 1,  given</sup> 

- that _y_ = 0 when _x_ = 0. 



- (A) _xy_ = C (B) _x_ = C _y_<sup>2</sup> (C) _y_ = C _x_ (D) _y_ = C _x_<sup>2</sup> 





**15.** The general solution of the differential equation _e_<sup>_x_</sup> _dy_ + ( _y e_<sup>_x_</sup> + 2 _x_ ) _dx_ = 0 is 

   - (A) _x e_<sup>_y_</sup> + _x_<sup>2</sup> = C (B) _x e_<sup>_y_</sup> + _y_<sup>2</sup> = C 

   - (C) _y e_<sup>_x_</sup> + _x_<sup>2</sup> = C (D) _y e_<sup>_y_</sup> + _x_<sup>2</sup> = C 



Reprint 2026-27 

336 MATHEMATICS 



#### **_Summary_** 

- <sup>An equation involving derivatives of the dependent variable with respect to</sup> independent variable (variables) is known as a differential equation. 

- <sup>Order of a differential equation is the order of the highest order derivative</sup> occurring in the differential equation. 

- <sup>Degree of a differential equation is defined if it is a polynomial equation in its</sup> derivatives. 

- <sup>Degree (when defined) of a differential equation is the highest power (positive</sup> integer only) of the highest order derivative in it. 

- <sup>A function which satisfies the given differential equation is called its solution.</sup> The solution which contains as many arbitrary constants as the order of the differential equation is called a general solution and the solution free from arbitrary constants is called particular solution. 

- <sup>Variable separable method is used to solve such an equation in which variables</sup> can be separated completely i.e. terms containing _y_ should remain with _dy_ and terms containing _x_ should remain with _dx_ . 

- <sup>A differential equation which can be expressed in the form</sup> _dy dx_ = _f_ ( _x_ , _y_ ) or = _g_ ( _x_ , _y_ ) where, _f_ ( _x_ , _y_ ) and _g_ ( _x_ , _y_ ) are homogenous 

- _dx dy_ 

- functions of degree zero is called a homogeneous differential equation. 

- _dy_ 

- �<sup>A differential equation of the form</sup> +P _y_ = Q , where P and Q are  constants _dx_ 

- or functions of _x_ only  is called a first order linear differential equation. 

#### **_Historical Note_** 

One of the principal languages of Science is that of differential equations. Interestingly, the date of birth of differential equations is taken to be November, 11,1675, when Gottfried Wilthelm Freiherr Leibnitz (1646 - 1716) first put in black 

1 2 and white the identity _y dy_ = _y_ , thereby introducing both the symbols ∫ and _dy_ . ∫ 2 

Leibnitz was actually interested in the problem of finding a curve whose tangents were prescribed. This led him to discover the ‘ _method of separation of variables_ ’ 1691. A year later he formulated the ‘ _method of solving the homogeneous_ 



Reprint 2026-27 

DIFFERENTIAL EQUATIONS 

337 



_differential equations of the first order_ ’. He went further in a very short time to the discovery of the ‘ _method of solving a linear differential equation of the first-order_ ’. How surprising is it that all these methods came from a single man and that too within 25 years of the birth of differential equations! 

In the old days, what we now call the ‘solution’ of a differential equation, was used to be referred to as ‘integral’ of the differential equation, the word being coined by James Bernoulli (1654 - 1705) in 1690. The word ‘solution was first used by Joseph Louis Lagrange (1736 - 1813) in 1774, which was almost hundred years since the birth of differential equations. It was Jules Henri Poincare (1854 - 1912) who strongly advocated the use of the word ‘solution’ and thus the word ‘solution’ has found its deserved place in modern terminology. The name of the ‘ _method of separation of variables_ ’ is due to John Bernoulli (1667 - 1748), a younger brother of James Bernoulli. 

Application to geometric problems were also considered. It was again John Bernoulli who first brought into light the intricate nature of differential equations. In a letter to Leibnitz, dated May 20, 1715, he revealed the solutions of the differential equation 



which led to three types of curves, viz., parabolas, hyperbolas and a class of cubic curves. This shows how varied the solutions of such innocent looking differential equation can be. From the second half of the twentieth century attention has been drawn to the investigation of this complicated nature of the solutions of differential equations, under the heading ‘ _qualitative analysis of differential equations_ ’. Now-a-days, this has acquired prime importance being absolutely necessary in almost all investigations. 

**— — �** 



Reprint 2026-27 

